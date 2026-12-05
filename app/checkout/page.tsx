import type { Metadata } from "next";
import CheckoutForm from "../components/checkout-form";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";
import { getCartCatalogProducts } from "../lib/supabase/catalog";

export const metadata: Metadata = {
  title: "Checkout — KICKSY.",
  description:
    "Order checkout simulation at KICKSY. No payment or physical shipping occurs.",
};

export default async function CheckoutPage() {
  const catalog = await getCartCatalogProducts();
  return (
    <>
      <SiteHeader />
      <CheckoutForm
        products={catalog.products}
        catalogSource={catalog.source}
        notice={catalog.notice}
      />
      <SiteFooter />
    </>
  );
}
