import "server-only";

import type { DemoCondition } from "../../types/product";

export type AdminProductInput = {
  slug: string;
  sku: string;
  name: string;
  brand: string;
  sizeEu: number;
  conditionGrade: DemoCondition;
  defects: string;
  description: string;
  priceVnd: number;
  isPublished: boolean;
  imageUrls: string[];
};

function isCondition(value: unknown): value is DemoCondition {
  return value === "Like New" || value === "Good" || value === "Fair";
}

function isHttpImageUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function parseAdminProductInput(
  value: unknown,
): AdminProductInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  const input = value as Record<string, unknown>;
  const imageUrls =
    Array.isArray(input.imageUrls) &&
    input.imageUrls.every(
      (image): image is string =>
        typeof image === "string" &&
        image.length <= 2048 &&
        isHttpImageUrl(image.trim()),
    )
      ? input.imageUrls.map((image) => image.trim())
      : null;

  if (
    typeof input.slug !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug.trim()) ||
    typeof input.sku !== "string" ||
    input.sku.trim().length < 1 ||
    input.sku.trim().length > 80 ||
    typeof input.name !== "string" ||
    input.name.trim().length < 1 ||
    input.name.trim().length > 160 ||
    typeof input.brand !== "string" ||
    input.brand.trim().length < 1 ||
    input.brand.trim().length > 100 ||
    typeof input.sizeEu !== "number" ||
    !Number.isSafeInteger(input.sizeEu) ||
    input.sizeEu < 1 ||
    input.sizeEu > 60 ||
    !isCondition(input.conditionGrade) ||
    typeof input.defects !== "string" ||
    input.defects.length > 2000 ||
    typeof input.description !== "string" ||
    input.description.trim().length < 1 ||
    input.description.trim().length > 2000 ||
    typeof input.priceVnd !== "number" ||
    !Number.isSafeInteger(input.priceVnd) ||
    input.priceVnd < 0 ||
    typeof input.isPublished !== "boolean" ||
    !imageUrls ||
    imageUrls.length < 1 ||
    imageUrls.length > 10
  ) {
    return null;
  }

  return {
    slug: input.slug.trim(),
    sku: input.sku.trim(),
    name: input.name.trim(),
    brand: input.brand.trim(),
    sizeEu: input.sizeEu,
    conditionGrade: input.conditionGrade,
    defects: input.defects.trim(),
    description: input.description.trim(),
    priceVnd: input.priceVnd,
    isPublished: input.isPublished,
    imageUrls,
  };
}
