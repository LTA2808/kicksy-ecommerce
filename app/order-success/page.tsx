import type { Metadata } from "next";
import OrderSuccessContent from "../components/order-success-content";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";

export const metadata: Metadata = {
  title: "Demo confirmation — KICKSY.",
  description:
    "Database-confirmed educational demo order reference. No payment is processed.",
};

export default function OrderSuccessPage() {
  return (
    <>
      <SiteHeader />
      <OrderSuccessContent />
      <SiteFooter />
    </>
  );
}
