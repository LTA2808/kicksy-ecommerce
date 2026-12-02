import type { DemoProduct } from "./product";

export type CatalogSource =
  | "supabase"
  | "development-fallback"
  | "unavailable";

export type CatalogResult = {
  products: DemoProduct[];
  source: CatalogSource;
  notice?: string;
};
