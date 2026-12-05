import { Suspense } from "react";
import { connection } from "next/server";
import { getCustomerAccess } from "../lib/customer/auth";
import SiteHeaderClient from "./site-header-client";

export default function SiteHeader() {
  return (
    <Suspense fallback={<SiteHeaderClient authState="loading" />}>
      <SiteHeaderForRequest />
    </Suspense>
  );
}

async function SiteHeaderForRequest() {
  await connection();
  const access = await getCustomerAccess();
  return (
    <SiteHeaderClient
      authState={
        access.status === "authenticated" ? "authenticated" : "signed-out"
      }
    />
  );
}
