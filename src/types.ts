export type PaymentMethod = 'transfer' | 'presencial' | 'mercadopago' | 'tarjeta';
export type ShippingMethod = 'retiro' | 'flete';
export type OrderStatus = 'pending' | 'approved' | 'cancelled';

export type Banner = {
  id: number;
  title?: string | null;
  subtitle?: string | null;
  image_url?: string | null;
  link_url?: string | null;
  order: number;
  active: boolean;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  image_url?: string | null;
  parent_id?: number | null;
  order?: number;
  active: boolean;
};

export type ProductImage = {
  id: number;
  product_id?: number;
  url: string;
  thumb_url?: string | null;
  order: number;
  is_primary: boolean;
};

export type PriceMode = 'override' | 'addon';

export type ProductOption = {
  id: number;
  product_id?: number;
  name: string;            // e.g. "Color", "Talle", "Medida"
  values: string[];        // e.g. ["Blanco", "Negro", "Piel"] o ["1m", "1.5m", "2m"]
  // Precios opcionales por valor (paralelos a values). Si está vacío o el
  // precio en una posición es null/0, ese valor usa el precio base.
  prices?: (number | string | null)[];
  // Cómo aplican los precios:
  //   'override' (default): el precio REEMPLAZA al base (ej: medidas).
  //   'addon': el precio se SUMA al base (ej: color cromado +$500).
  // Fórmula final: max(base, max(overrides)) + sum(addons)
  price_mode?: PriceMode;
  sort_order: number;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  category_id?: number | null;
  price: number;
  transfer_discount_pct?: number | null;
  stock: number;
  low_stock_threshold: number;
  active: boolean;
  featured: boolean;
  created_at?: string;
  product_images?: ProductImage[];
  product_options?: ProductOption[];
  categories?: { name: string; slug: string } | null;
};

export type CartItem = {
  id: number;             // product id
  cart_key: string;       // unique key: "productId" or "productId::optionsJson"
  name: string;
  slug: string;
  price: number;
  stock: number;
  transfer_discount_pct?: number | null;
  product_images?: ProductImage[];
  image_url?: string;
  quantity: number;
  selected_options?: Record<string, string>;
};

export type OrderItem = {
  id: number;
  quantity: number;
  unit_price: number;
  selected_options?: Record<string, string> | null;
  products?: { id: number; name: string; slug: string } | null;
};

export type Order = {
  id: number;
  status: OrderStatus;
  total: number;
  customer_name: string;
  customer_email: string;
  customer_phone?: string | null;
  mp_payment_id?: string | null;
  address?: string;
  address2?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  payment_method?: PaymentMethod;
  shipping_method?: ShippingMethod;
  shipping_first_name?: string | null;
  shipping_last_name?: string | null;
  shipping_address?: string | null;
  shipping_address2?: string | null;
  shipping_city?: string | null;
  shipping_province?: string | null;
  shipping_postal_code?: string | null;
  notes?: string | null;
  created_at: string;
  order_items?: OrderItem[];
};

export type StockItem = {
  id: number;
  name: string;
  stock: number;
  low_stock_threshold: number;
  status: 'ok' | 'low' | 'out';
  categories?: { name: string } | null;
};

export type SiteConfig = {
  whatsapp: string;
  phone: string;
  email: string;
  instagram: string;
  facebook: string;
  about_text: string;
  shipping_text: string;
  [key: string]: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page?: number;
  limit?: number;
};

export type OrderSummary = {
  items: Array<{ id?: number; name: string; price: number; quantity: number; selected_options?: Record<string, string> }>;
  total: number;
  payment_method: PaymentMethod;
  shipping_method: ShippingMethod;
};

export interface CheckoutState {
  billing: {
    first_name: string;
    last_name: string;
    company: string;
    address: string;
    address2: string;
    city: string;
    province: string;
    postal_code: string;
    phone: string;
    email: string;
  };
  shippingAddr: {
    first_name: string;
    last_name: string;
    company: string;
    address: string;
    address2: string;
    city: string;
    province: string;
    postal_code: string;
  } | null;
  notes: string;
}

export type ColgadoFeature = {
  title: string;
  detail: string;
};

export type Colgado = {
  id: number;
  title: string;
  subtitle: string | null;
  features: ColgadoFeature[];
  images: string[];
  order?: number;
  active?: boolean;
};
