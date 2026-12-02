export const PRODUCT_IMAGES_BUCKET = "kicksy-product-images";
export const MAX_PRODUCT_IMAGES = 10;
export const MAX_IMAGE_FILE_BYTES = 5 * 1024 * 1024; // 5 MiB
export const MAX_SERVER_PROXY_MULTIPART_BYTES = 4 * 1024 * 1024; // Stay under Vercel serverless body limit
export const IMAGE_SIGNATURE_BYTES = 16;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export type DetectedImageFormat = {
  mimeType: AllowedImageMimeType;
  extension: "jpg" | "png" | "webp";
};

export function isAllowedImageMimeType(
  value: string,
): value is AllowedImageMimeType {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(
    value.toLowerCase(),
  );
}

/**
 * Inspects file header magic bytes rather than trusting filename or browser MIME strings.
 */
export function detectImageFormatFromBytes(
  bytes: Uint8Array,
): DetectedImageFormat | null {
  if (bytes.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mimeType: "image/png", extension: "png" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mimeType: "image/webp", extension: "webp" };
  }

  return null;
}

export function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

export function hexToBytes(hex: string): Uint8Array | null {
  const normalized = hex.trim().toLowerCase();
  if (
    normalized.length < 24 ||
    normalized.length > 64 ||
    normalized.length % 2 !== 0 ||
    !/^[0-9a-f]+$/.test(normalized)
  ) {
    return null;
  }

  const out = new Uint8Array(normalized.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(normalized.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function validateClientImageFile(file: {
  name: string;
  type: string;
  size: number;
}): string | null {
  if (file.size <= 0) {
    return `${file.name || "Selected file"} is empty.`;
  }
  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return `${file.name || "Selected file"} exceeds the 5 MB image limit.`;
  }
  if (file.type && !isAllowedImageMimeType(file.type)) {
    return `${file.name || "Selected file"} must be a JPG, PNG, or WebP image.`;
  }
  return null;
}

export async function readFileMagicHeaderHex(file: Blob): Promise<string> {
  const slice = file.slice(0, IMAGE_SIGNATURE_BYTES);
  const buffer = await slice.arrayBuffer();
  return bytesToHex(new Uint8Array(buffer));
}

export async function validateClientImageContent(file: File): Promise<{
  error?: string;
  headerHex?: string;
  detectedMimeType?: AllowedImageMimeType;
}> {
  const basicError = validateClientImageFile(file);
  if (basicError) {
    return { error: basicError };
  }

  const headerBytes = new Uint8Array(
    await file.slice(0, IMAGE_SIGNATURE_BYTES).arrayBuffer(),
  );
  const detected = detectImageFormatFromBytes(headerBytes);
  if (!detected) {
    return {
      error: `${file.name || "Selected file"} is not a valid JPG, PNG, or WebP image.`,
    };
  }
  if (file.type && file.type.toLowerCase() !== detected.mimeType) {
    return {
      error: `${file.name || "Selected file"} header does not match its declared file type.`,
    };
  }

  return {
    headerHex: bytesToHex(headerBytes),
    detectedMimeType: detected.mimeType,
  };
}

/**
 * Generates a collision-safe, traversal-proof object key ignoring user filenames.
 */
export function generateSafeStorageObjectPath(
  extension: DetectedImageFormat["extension"],
  uniqueId: string,
  date = new Date(),
): string {
  const safeId = uniqueId.toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (!safeId) {
    throw new Error("Invalid object identifier.");
  }
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `products/${year}-${month}/${safeId}.${extension}`;
}
