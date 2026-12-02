import { randomUUID } from "node:crypto";
import {
  adminJson,
  hasSameOrigin,
  readAdminJson,
  requireAdminApi,
} from "../../../lib/admin/api";
import {
  detectImageFormatFromBytes,
  generateSafeStorageObjectPath,
  hexToBytes,
  isAllowedImageMimeType,
  MAX_IMAGE_FILE_BYTES,
  MAX_PRODUCT_IMAGES,
  MAX_SERVER_PROXY_MULTIPART_BYTES,
  PRODUCT_IMAGES_BUCKET,
} from "../../../lib/admin/image-upload";

type PreparedUpload = {
  bytes: Uint8Array;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  objectPath: string;
  sizeBytes: number;
};

type SignedUploadRequestItem = {
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  sizeBytes: number;
  objectPath: string;
};

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function isStorageConfigErrorMessage(rawMessage: string): boolean {
  const message = rawMessage.toLowerCase();
  return (
    message.includes("bucket") ||
    message.includes("not found") ||
    message.includes("policy") ||
    message.includes("row-level security")
  );
}

function parseSignedUploadRequests(
  body: unknown,
): { ok: true; items: SignedUploadRequestItem[] } | { ok: false; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Invalid image upload request." };
  }

  const files = (body as { files?: unknown }).files;
  if (!Array.isArray(files) || files.length === 0) {
    return { ok: false, error: "Select at least one image to upload." };
  }
  if (files.length > MAX_PRODUCT_IMAGES) {
    return {
      ok: false,
      error: `Upload at most ${MAX_PRODUCT_IMAGES} images at once.`,
    };
  }

  const items: SignedUploadRequestItem[] = [];
  for (const entry of files) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return { ok: false, error: "Invalid image metadata entry." };
    }

    const record = entry as Record<string, unknown>;
    const sizeBytes = record.sizeBytes;
    const rawMime = typeof record.mimeType === "string" ? record.mimeType.trim().toLowerCase() : "";
    const headerHex = typeof record.headerHex === "string" ? record.headerHex : "";

    if (
      typeof sizeBytes !== "number" ||
      !Number.isSafeInteger(sizeBytes) ||
      sizeBytes <= 0
    ) {
      return { ok: false, error: "Empty files cannot be uploaded." };
    }
    if (sizeBytes > MAX_IMAGE_FILE_BYTES) {
      return { ok: false, error: "Each image must be 5 MB or smaller." };
    }
    if (rawMime && !isAllowedImageMimeType(rawMime)) {
      return {
        ok: false,
        error: "Only JPG, PNG, and WebP images are allowed.",
      };
    }

    const headerBytes = hexToBytes(headerHex);
    if (!headerBytes) {
      return {
        ok: false,
        error: "File content header must be a valid JPG, PNG, or WebP image.",
      };
    }

    const detected = detectImageFormatFromBytes(headerBytes);
    if (!detected) {
      return {
        ok: false,
        error: "File content must be a valid JPG, PNG, or WebP image.",
      };
    }
    if (rawMime && rawMime !== detected.mimeType) {
      return {
        ok: false,
        error: "File header does not match its declared image type.",
      };
    }

    items.push({
      mimeType: detected.mimeType,
      sizeBytes,
      objectPath: generateSafeStorageObjectPath(detected.extension, randomUUID()),
    });
  }

  return { ok: true, items };
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) {
    return adminJson({ error: "This request is not allowed." }, 403);
  }

  const guarded = await requireAdminApi();
  if (!guarded.ok) {
    return guarded.response;
  }

  const contentType =
    request.headers
      .get("content-type")
      ?.split(";", 1)[0]
      .trim()
      .toLowerCase() ?? "";

  // Preferred flow: issue admin-authorized signed Storage upload URLs so
  // large binary payloads go directly from browser -> Supabase Storage without
  // hitting Vercel serverless request-body limits.
  if (contentType === "application/json") {
    const bodyRead = await readAdminJson(request, 16_000);
    if (!bodyRead.ok) {
      return bodyRead.response;
    }

    const parsed = parseSignedUploadRequests(bodyRead.value);
    if (!parsed.ok) {
      return adminJson({ error: parsed.error }, 400);
    }

    const storage = guarded.access.supabase.storage.from(PRODUCT_IMAGES_BUCKET);
    const uploads: Array<{
      path: string;
      token: string;
      signedUrl: string;
      publicUrl: string;
      mimeType: "image/jpeg" | "image/png" | "image/webp";
      sizeBytes: number;
    }> = [];

    for (const item of parsed.items) {
      const { data: signedData, error } = await storage.createSignedUploadUrl(
        item.objectPath,
        { upsert: false },
      );

      if (error || !signedData?.token || !signedData?.signedUrl) {
        const missingBucket = error
          ? isStorageConfigErrorMessage(error.message)
          : false;
        return adminJson(
          {
            error: missingBucket
              ? "Product image storage is not configured yet. Apply the proposed Supabase Storage migration or paste HTTPS image URLs."
              : "Direct upload permission could not be prepared right now.",
          },
          missingBucket ? 503 : 502,
        );
      }

      const { data: urlData } = storage.getPublicUrl(item.objectPath);
      if (!isHttpsUrl(signedData.signedUrl) || !isHttpsUrl(urlData.publicUrl)) {
        return adminJson(
          { error: "Storage URLs must use HTTPS." },
          502,
        );
      }

      uploads.push({
        path: signedData.path || item.objectPath,
        token: signedData.token,
        signedUrl: signedData.signedUrl,
        publicUrl: urlData.publicUrl,
        mimeType: item.mimeType,
        sizeBytes: item.sizeBytes,
      });
    }

    return adminJson({ mode: "signed-upload", uploads }, 201);
  }

  // Fallback for direct multipart API callers within serverless size bounds.
  if (!contentType.startsWith("multipart/form-data")) {
    return adminJson(
      { error: "Send upload metadata as JSON or files as multipart/form-data." },
      415,
    );
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    if (!/^\d+$/.test(contentLength)) {
      return adminJson({ error: "The request size is invalid." }, 400);
    }
    if (Number(contentLength) > MAX_SERVER_PROXY_MULTIPART_BYTES) {
      return adminJson(
        {
          error:
            "Multipart request exceeds the server proxy limit. Use direct signed upload or upload smaller batches.",
        },
        413,
      );
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return adminJson({ error: "Uploaded image form data could not be read." }, 400);
  }

  const files = formData
    .getAll("files")
    .filter((entry): entry is File => entry instanceof File);

  if (files.length === 0) {
    return adminJson({ error: "Select at least one image to upload." }, 400);
  }
  if (files.length > MAX_PRODUCT_IMAGES) {
    return adminJson(
      { error: `Upload at most ${MAX_PRODUCT_IMAGES} images at once.` },
      400,
    );
  }

  let totalBytes = 0;
  const prepared: PreparedUpload[] = [];
  for (const file of files) {
    if (file.size <= 0) {
      return adminJson({ error: "Empty files cannot be uploaded." }, 400);
    }
    if (file.size > MAX_IMAGE_FILE_BYTES) {
      return adminJson(
        { error: "Each image must be 5 MB or smaller." },
        400,
      );
    }
    totalBytes += file.size;
    if (totalBytes > MAX_SERVER_PROXY_MULTIPART_BYTES) {
      return adminJson(
        {
          error:
            "Upload batch exceeds server proxy size limit. Use direct signed upload or smaller batches.",
        },
        413,
      );
    }
    if (file.type && !isAllowedImageMimeType(file.type)) {
      return adminJson(
        { error: "Only JPG, PNG, and WebP images are allowed." },
        400,
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const detected = detectImageFormatFromBytes(bytes);
    if (!detected) {
      return adminJson(
        { error: "File content must be a valid JPG, PNG, or WebP image." },
        400,
      );
    }

    prepared.push({
      bytes,
      mimeType: detected.mimeType,
      objectPath: generateSafeStorageObjectPath(detected.extension, randomUUID()),
      sizeBytes: bytes.byteLength,
    });
  }

  const storage = guarded.access.supabase.storage.from(PRODUCT_IMAGES_BUCKET);
  const uploaded: Array<{
    url: string;
    path: string;
    mimeType: string;
    sizeBytes: number;
  }> = [];

  for (const item of prepared) {
    const { error } = await storage.upload(item.objectPath, item.bytes, {
      contentType: item.mimeType,
      upsert: false,
      cacheControl: "31536000",
    });

    if (error) {
      const missingBucket = isStorageConfigErrorMessage(error.message);
      return adminJson(
        {
          error: missingBucket
            ? "Product image storage is not configured yet. Apply the proposed Supabase Storage migration or paste HTTPS image URLs."
            : "Product images could not be uploaded right now.",
        },
        missingBucket ? 503 : 502,
      );
    }

    const { data: urlData } = storage.getPublicUrl(item.objectPath);
    if (!isHttpsUrl(urlData.publicUrl)) {
      return adminJson(
        { error: "Uploaded storage URL must use HTTPS." },
        502,
      );
    }

    uploaded.push({
      url: urlData.publicUrl,
      path: item.objectPath,
      mimeType: item.mimeType,
      sizeBytes: item.sizeBytes,
    });
  }

  return adminJson({ mode: "multipart", images: uploaded }, 201);
}
