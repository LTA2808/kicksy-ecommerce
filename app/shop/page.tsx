import type { Metadata } from "next";
import { Suspense } from "react";
import LoadingState from "../components/loading-state";
import SiteHeader from "../components/site-header";
import ShopBrowser from "../components/shop-browser";
import { parseShopSearchParams } from "../lib/catalog-pagination";
import { getPaginatedCatalogProducts } from "../lib/supabase/catalog";

export const metadata: Metadata = {
  title: "Shop sneakers — KICKSY.",
  description:
    "Browse curated pre-owned sneakers sorted by brand, EU size, condition grade and price.",
};

async function ShopCatalogLoader({
  searchParams,
}: {
  searchParams: PageProps<"/shop">["searchParams"];
}) {
  const rawParams = await searchParams;
  const filters = parseShopSearchParams(rawParams);
  const catalog = await getPaginatedCatalogProducts(filters);

  return (
    <ShopBrowser
      availableBrands={catalog.availableBrands}
      availableSizes={catalog.availableSizes}
      catalogSource={catalog.source}
      filteredCount={catalog.filteredCount}
      initialFilters={filters}
      notice={catalog.notice}
      page={catalog.page}
      pageSize={catalog.pageSize}
      products={catalog.products}
      totalCatalogCount={catalog.totalCatalogCount}
      totalPages={catalog.totalPages}
    />
  );
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <>
      <SiteHeader />
      <Suspense fallback={<LoadingState label="Loading sneakers…" variant="shop" />}>
        <ShopCatalogLoader searchParams={searchParams} />
      </Suspense>
    </>
  );
}
