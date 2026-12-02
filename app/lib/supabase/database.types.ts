import type { ProductStatus } from "../../types/product";
import type { DemoCondition } from "../../types/product";

type TableDefinition<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type ProductRow = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  size_eu: number;
  condition_grade: DemoCondition;
  defects: string;
  description: string;
  price_vnd: number;
  status: ProductStatus;
  is_published: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

type ProductImageRow = {
  id: string;
  product_id: string;
  image_url: string;
  sort_order: number;
};

type OrderRow = {
  id: string;
  public_order_code: string;
  customer_name: string;
  phone: string;
  delivery_address: string;
  city_province: string;
  note: string | null;
  subtotal_vnd: number;
  total_vnd: number;
  payment_method: "demo";
  order_status: "demo_pending" | "reserved" | "cancelled" | "completed";
  is_demo: true;
  created_at: string;
};

type OrderItemRow = {
  id: string;
  order_id: string;
  product_id: string;
  unit_price_vnd: number;
  quantity: 1;
};

type AdminUserRow = {
  user_id: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      products: TableDefinition<
        ProductRow,
        Omit<ProductRow, "created_at" | "updated_at"> &
          Partial<Pick<ProductRow, "created_at" | "updated_at">>,
        Partial<Omit<ProductRow, "id" | "created_at">>
      >;
      product_images: TableDefinition<
        ProductImageRow,
        Omit<ProductImageRow, "id"> & Partial<Pick<ProductImageRow, "id">>,
        Partial<Omit<ProductImageRow, "id">>
      >;
      orders: TableDefinition<
        OrderRow,
        Omit<OrderRow, "id" | "created_at"> &
          Partial<Pick<OrderRow, "id" | "created_at">>,
        Partial<Omit<OrderRow, "id" | "created_at">>
      >;
      order_items: TableDefinition<
        OrderItemRow,
        Omit<OrderItemRow, "id"> & Partial<Pick<OrderItemRow, "id">>,
        Partial<Omit<OrderItemRow, "id">>
      >;
      admin_users: TableDefinition<
        AdminUserRow,
        AdminUserRow,
        Partial<AdminUserRow>
      >;
    };
    Views: Record<string, never>;
    Functions: {
      consume_demo_order_attempt: {
        Args: {
          p_rate_limit_key: string;
        };
        Returns: boolean;
      };
      create_demo_order: {
        Args: {
          p_customer_name: string;
          p_phone: string;
          p_delivery_address: string;
          p_city_province: string;
          p_note: string | null;
          p_product_ids: string[];
        };
        Returns: string;
      };
      admin_save_product: {
        Args: {
          p_product_id: string | null;
          p_slug: string;
          p_sku: string;
          p_name: string;
          p_brand: string;
          p_size_eu: number;
          p_condition_grade: DemoCondition;
          p_defects: string;
          p_description: string;
          p_price_vnd: number;
          p_is_published: boolean;
          p_image_urls: string[];
        };
        Returns: string;
      };
      admin_set_product_status: {
        Args: {
          p_product_id: string;
          p_status: string;
        };
        Returns: string;
      };
      admin_transition_order_status: {
        Args: {
          p_order_id: string;
          p_order_status: string;
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
