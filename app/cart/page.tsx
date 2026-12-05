import type { Metadata } from "next";
import CartPageContent from "../components/cart-page-content";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";
import { getCartCatalogProducts } from "../lib/supabase/catalog";

export const metadata: Metadata = {
  title: "Cart — KICKSY.",
  description:
    "Review your selected pre-owned sneakers before proceeding to checkout.",
};

export default async function CartPage() {
  const catalog = await getCartCatalogProducts();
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
