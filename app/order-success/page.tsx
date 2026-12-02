import type { Metadata } from "next";
import OrderSuccessContent from "../components/order-success-content";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";

export const metadata: Metadata = {
  title: "Order Confirmation — KICKSY.",
  description:
    "Simulated order reference recorded at KICKSY. No payment was processed.",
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
