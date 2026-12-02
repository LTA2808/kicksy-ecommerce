export type DemoCondition = "Like New" | "Good" | "Fair";

export type DemoImage = {
  src: string;
  alt: string;
};

export type ProductStatus = "available" | "reserved" | "sold";

export type DemoProduct = {
  id: string;
  sku: string;
  slug: string;
  number: string;
  name: string;
  brand: string;
  category: string;
  color: string;
  euSize: number;
  priceVnd: number;
  condition: DemoCondition;
  wearDescription: string;
  description: string;
  stockStatus: string;
  status: ProductStatus;
  isPublished: boolean;
  isDemo: boolean;
  demoCartEnabled: boolean;
  details: { label: string; value: string }[];
  images: DemoImage[];
  tone: "sand" | "rose" | "blue" | "green";
};
