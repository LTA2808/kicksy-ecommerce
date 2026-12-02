import { adminJson, requireAdminApi } from "../../../lib/admin/api";

export async function GET() {
  const guarded = await requireAdminApi();
  if (!guarded.ok) {
    return guarded.response;
  }

  const { data: orders, error } = await guarded.access.supabase
    .from("orders")
    .select(
      "id,public_order_code,customer_name,phone,delivery_address,city_province,note,subtotal_vnd,total_vnd,order_status,created_at",
    )
    .eq("is_demo", true)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !orders) {
    return adminJson({ error: "Demo orders could not be loaded." }, 502);
  }
  if (orders.length === 0) {
    return adminJson({ orders: [] });
  }

  const { data: items, error: itemError } = await guarded.access.supabase
    .from("order_items")
    .select("order_id,product_id,unit_price_vnd,quantity")
    .in(
      "order_id",
      orders.map((order) => order.id),
    );

  if (itemError || !items) {
    return adminJson({ error: "Demo order items could not be loaded." }, 502);
  }

  const productIds = [...new Set(items.map((item) => item.product_id))];
  const { data: products, error: productError } =
    productIds.length > 0
      ? await guarded.access.supabase
          .from("products")
          .select("id,name,slug,brand,size_eu,condition_grade,status")
          .in("id", productIds)
      : { data: [], error: null };

  if (productError || !products) {
    return adminJson({ error: "Demo order product details could not be loaded." }, 502);
  }

  const productsById = new Map(products.map((product) => [product.id, product]));
  const itemsByOrder = new Map<string, typeof items>();
  for (const item of items) {
    const orderItems = itemsByOrder.get(item.order_id) ?? [];
    orderItems.push(item);
    itemsByOrder.set(item.order_id, orderItems);
  }

  return adminJson({
    orders: orders.map((order) => ({
      id: order.id,
      publicOrderCode: order.public_order_code,
      customerName: order.customer_name,
      phone: order.phone,
      deliveryAddress: order.delivery_address,
      cityProvince: order.city_province,
      note: order.note,
      subtotalVnd: Number(order.subtotal_vnd),
      totalVnd: Number(order.total_vnd),
      orderStatus: order.order_status,
      createdAt: order.created_at,
      items: (itemsByOrder.get(order.id) ?? []).map((item) => {
        const product = productsById.get(item.product_id);
        return {
          productId: item.product_id,
          name: product?.name ?? "Deleted demo product",
          slug: product?.slug ?? "",
          brand: product?.brand ?? "Demo",
          sizeEu: product?.size_eu ?? null,
          conditionGrade: product?.condition_grade ?? null,
          productStatus: product?.status ?? null,
          unitPriceVnd: Number(item.unit_price_vnd),
          quantity: item.quantity,
        };
      }),
    })),
  });
}
