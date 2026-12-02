import type { Metadata } from "next";
import ShopBrowser from "../components/shop-browser";
import { getCatalogProducts } from "../lib/supabase/catalog";

export const metadata: Metadata = {
  title: "Shop demo pairs — KICKSY.",
  description:
    "Search and filter fictional secondhand sneaker listings in the KICKSY university demo.",
};

export default async function ShopPage() {
  const catalog = await getCatalogProducts();
  return (
    <ShopBrowser
      products={catalog.products}
      catalogSource={catalog.source}
      notice={catalog.notice}
    />
  );
}
