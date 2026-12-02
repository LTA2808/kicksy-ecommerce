import type { Metadata } from "next";
import CartPageContent from "../components/cart-page-content";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";
import { getCatalogProducts } from "../lib/supabase/catalog";

export const metadata: Metadata = {
  title: "Demo cart — KICKSY.",
  description:
    "Review your client-side demo cart. No items are real stock or available for purchase.",
};

export default async function CartPage() {
  const catalog = await getCatalogProducts();
  return (
    <>
      <SiteHeader />
      <CartPageContent
        products={catalog.products}
        catalogSource={catalog.source}
        notice={catalog.notice}
      />
      <SiteFooter />
    </>
  );
}
