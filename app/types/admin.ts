import type { DemoCondition, ProductStatus } from "./product";

export type AdminProduct = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  sizeEu: number;
  conditionGrade: DemoCondition;
  defects: string;
  description: string;
  priceVnd: number;
  status: ProductStatus;
  isPublished: boolean;
  imageUrls: string[];
};

export type AdminOrderItem = {
  productId: string;
  name: string;
  slug: string;
  brand: string;
  sizeEu: number | null;
  conditionGrade: DemoCondition | null;
  productStatus: ProductStatus | null;
  unitPriceVnd: number;
  quantity: number;
};

export type AdminOrder = {
  id: string;
  publicOrderCode: string;
  customerName: string;
  phone: string;
  deliveryAddress: string;
  cityProvince: string;
  note: string | null;
  subtotalVnd: number;
  totalVnd: number;
  orderStatus: "demo_pending" | "reserved" | "cancelled" | "completed";
  createdAt: string;
  items: AdminOrderItem[];
};
