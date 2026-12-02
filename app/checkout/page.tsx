import type { Metadata } from "next";
import CheckoutForm from "../components/checkout-form";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";
import { getCatalogProducts } from "../lib/supabase/catalog";

export const metadata: Metadata = {
  title: "Demo checkout — KICKSY.",
  description:
    "A non-payment educational checkout simulation. No real orders or payments are processed.",
};

export default async function CheckoutPage() {
  const catalog = await getCatalogProducts();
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
