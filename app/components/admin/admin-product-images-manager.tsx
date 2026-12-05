"use client";

import { useRef, useState } from "react";
import {
  MAX_PRODUCT_IMAGES,
  type AllowedImageMimeType,
  validateClientImageContent,
} from "../../lib/admin/image-upload";

export type ProductImageDraftItem =
  | {
      id: string;
      kind: "url";
      url: string;
    }
  | {
      id: string;
      kind: "file";
      file: File;
      previewUrl: string;
      sizeBytes: number;
      mimeType: AllowedImageMimeType;
      headerHex: string;
    };

function isValidHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function revokePendingPreviews(items: ProductImageDraftItem[]) {
  for (const item of items) {
    if (item.kind === "file") {
      URL.revokeObjectURL(item.previewUrl);
    }
  }
}

export default function AdminProductImagesManager({
  items,
  onChange,
  onUploadPending,
  isBusy,
  isUploading,
  uploadProgress,
}: {
  items: ProductImageDraftItem[];
  onChange: (nextItems: ProductImageDraftItem[]) => void;
  onUploadPending: () => Promise<void>;
  isBusy: boolean;
  isUploading: boolean;
  uploadProgress?: { completed: number; total: number } | null;
}) {
  const [urlInput, setUrlInput] = useState("");
  const [localError, setLocalError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pendingCount = items.filter((item) => item.kind === "file").length;
  const remainingSlots = MAX_PRODUCT_IMAGES - items.length;

  async function handleFilesSelected(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    setLocalError("");
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selectedFiles.length === 0) {
      return;
    }

    if (items.length + selectedFiles.length > MAX_PRODUCT_IMAGES) {
      setLocalError(
        `A product can have at most ${MAX_PRODUCT_IMAGES} images (${remainingSlots} slot${
          remainingSlots === 1 ? "" : "s"
        } remaining).`,
      );
      return;
    }

    const nextEntries: ProductImageDraftItem[] = [];
    for (const file of selectedFiles) {
      const check = await validateClientImageContent(file);
      if (check.error || !check.headerHex || !check.detectedMimeType) {
        revokePendingPreviews(nextEntries);
        setLocalError(
          check.error ?? "Selected file could not be validated as an image.",
        );
        return;
      }

      nextEntries.push({
        id: `file-${crypto.randomUUID()}`,
        kind: "file",
        file,
        previewUrl: URL.createObjectURL(file),
        sizeBytes: file.size,
        mimeType: check.detectedMimeType,
        headerHex: check.headerHex,
      });
    }

    onChange([...items, ...nextEntries]);
  }

  function handleAddUrls() {
    setLocalError("");
    const rawLines = urlInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (rawLines.length === 0) {
      setLocalError("Enter an HTTPS image URL.");
      return;
    }

    if (items.length + rawLines.length > MAX_PRODUCT_IMAGES) {
      setLocalError(
        `You can add at most ${remainingSlots} more image${
          remainingSlots === 1 ? "" : "s"
        } (limit ${MAX_PRODUCT_IMAGES}).`,
      );
      return;
    }

    for (const candidate of rawLines) {
      if (candidate.length > 2048 || !isValidHttpsUrl(candidate)) {
        setLocalError(
          `Invalid image URL: "${candidate.slice(0, 60)}". Only HTTPS URLs are allowed.`,
        );
        return;
      }
    }

    const nextEntries: ProductImageDraftItem[] = rawLines.map((url) => ({
      id: `url-${crypto.randomUUID()}`,
      kind: "url",
      url,
    }));

    onChange([...items, ...nextEntries]);
    setUrlInput("");
  }

  function moveItem(index: number, delta: -1 | 1) {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= items.length) {
      return;
    }
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    onChange(copy);
  }

  function setCover(index: number) {
    if (index <= 0 || index >= items.length) {
      return;
    }
    const copy = [...items];
    const [chosen] = copy.splice(index, 1);
    copy.unshift(chosen);
    onChange(copy);
  }

  function removeItem(index: number) {
    const copy = [...items];
    const [removed] = copy.splice(index, 1);
    if (removed?.kind === "file") {
      URL.revokeObjectURL(removed.previewUrl);
    }
    setLocalError("");
    onChange(copy);
  }

  return (
    <div className="admin-images-manager">
      <div className="admin-images-header">
        <div>
          <span className="admin-images-label">
            Product images <span aria-hidden="true">*</span>
          </span>
          <small>
            {items.length}/{MAX_PRODUCT_IMAGES} images · First image is the primary cover photo.
          </small>
        </div>
        <div className="admin-images-upload-actions">
          <input
            ref={fileInputRef}
            accept="image/jpeg,image/png,image/webp"
            className="visually-hidden"
            disabled={isBusy || remainingSlots <= 0}
            id="admin-image-file-input"
            multiple
            onChange={(event) => void handleFilesSelected(event)}
            type="file"
          />
          <button
            className="admin-secondary-button"
            disabled={isBusy || remainingSlots <= 0}
            onClick={() => fileInputRef.current?.click()}
            type="button"
          >
            Select image files +
          </button>
          {pendingCount > 0 ? (
            <button
              aria-busy={isUploading}
              className="button button-lime admin-upload-now-button"
              disabled={isBusy}
              onClick={() => void onUploadPending()}
              type="button"
            >
              {isUploading
                ? uploadProgress
                  ? `Uploading ${Math.min(uploadProgress.completed + 1, uploadProgress.total)} / ${uploadProgress.total}…`
                  : "Uploading…"
                : `Upload ${pendingCount} photo${pendingCount === 1 ? "" : "s"}`}
            </button>
          ) : null}
        </div>
      </div>

      <p className="admin-images-hint">
        Supports JPG, PNG, and WebP up to 5 MB per file (uploaded directly to Storage), or paste existing HTTPS image URLs below.
      </p>

      {localError ? (
        <p className="admin-field-error" role="alert">
          {localError}
        </p>
      ) : null}

      {items.length > 0 ? (
        <ul className="admin-image-grid" aria-label="Selected product images">
          {items.map((item, index) => {
            const previewSrc = item.kind === "file" ? item.previewUrl : item.url;
            const isCover = index === 0;
            const titleText =
              item.kind === "file" ? item.file.name : item.url;

            return (
              <li
                className={`admin-image-tile${isCover ? " is-cover" : ""}`}
                key={item.id}
              >
                <div className="admin-image-tile-media">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    alt={`Product preview ${index + 1}`}
                    decoding="async"
                    src={previewSrc}
                  />
                  <span
                    className={`admin-image-badge${
                      isCover ? " is-cover" : ""
                    }`}
                  >
                    {isCover ? "COVER" : `#${index + 1}`}
                  </span>
                  {item.kind === "file" ? (
                    <span className="admin-image-pending-badge">
                      READY TO UPLOAD
                    </span>
                  ) : null}
                </div>

                <div className="admin-image-tile-meta">
                  <span className="admin-image-caption" title={titleText}>
                    {item.kind === "file"
                      ? `${item.file.name} (${formatFileSize(item.sizeBytes)})`
                      : item.url}
                  </span>
                  <div className="admin-image-tile-actions">
                    {!isCover ? (
                      <button
                        className="admin-text-button"
                        disabled={isBusy}
                        onClick={() => setCover(index)}
                        type="button"
                      >
                        Set cover
                      </button>
                    ) : null}
                    <button
                      aria-label={`Move image ${index + 1} earlier`}
                      className="admin-text-button"
                      disabled={isBusy || index === 0}
                      onClick={() => moveItem(index, -1)}
                      type="button"
                    >
                      ←
                    </button>
                    <button
                      aria-label={`Move image ${index + 1} later`}
                      className="admin-text-button"
                      disabled={isBusy || index === items.length - 1}
                      onClick={() => moveItem(index, 1)}
                      type="button"
                    >
                      →
                    </button>
                    <button
                      aria-label={`Remove image ${index + 1}`}
                      className="admin-text-button admin-image-remove"
                      disabled={isBusy}
                      onClick={() => removeItem(index)}
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="admin-images-empty">
          No product images selected yet. Upload photos from your computer or add HTTPS URLs.
        </div>
      )}

      <div className="admin-url-adder">
        <label htmlFor="admin-image-url-input">Add HTTPS image URL(s)</label>
        <div className="admin-url-adder-row">
          <textarea
            aria-describedby="admin-image-url-help"
            disabled={isBusy || remainingSlots <= 0}
            id="admin-image-url-input"
            onChange={(event) => setUrlInput(event.target.value)}
            placeholder="https://example.com/sneaker-front.jpg (one URL per line)"
            rows={2}
            value={urlInput}
          />
          <button
            className="admin-secondary-button"
            disabled={isBusy || remainingSlots <= 0 || !urlInput.trim()}
            onClick={handleAddUrls}
            type="button"
          >
            Add URL
          </button>
        </div>
        <small id="admin-image-url-help">
          You can paste multiple HTTPS URLs (one per line). Removing an image here only detaches it from this listing.
        </small>
      </div>
    </div>
  );
}
