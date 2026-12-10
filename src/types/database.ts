export type ProductCategory =
  | "Conjuntos"
  | "Lingeries"
  | "Acessórios"
  | "Cosméticos Sensuais";

export type ProductSize = "P" | "M" | "G" | "GG" | "Único";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Conjuntos",
  "Lingeries",
  "Acessórios",
  "Cosméticos Sensuais",
];

export const PRODUCT_SIZES: ProductSize[] = ["P", "M", "G", "GG", "Único"];

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  promo_price: number | null;
  category: ProductCategory;
  sizes: string[];
  image_url: string | null;
  in_stock: boolean;
  featured: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  is_admin: boolean;
  created_at?: string;
  updated_at?: string;
}

export type PaymentGateway = "mercadopago" | "asaas" | "pagbank" | "pix_whatsapp";

export interface StoreSettings {
  id: number;
  store_name: string;
  active_gateway: PaymentGateway;
  public_key: string;
  access_token: string;
  pix_key: string;
  whatsapp_number: string;
  updated_at?: string;
}

export interface OrderItem {
  product_id: string;
  sku: string;
  name: string;
  size: string;
  quantity: number;
  unit_price: number;
  image_url: string | null;
}

export interface Order {
  id: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_method: string;
  shipping_cep: string | null;
  shipping_address: string | null;
  shipping_cost: number;
  subtotal: number;
  total: number;
  payment_method: string;
  payment_status: string;
  gateway_reference: string | null;
  items: OrderItem[];
  created_at: string;
}
