import { fetchApi } from "./client";
import type { Product, Order, OrderStatus, DashboardStats, CartItem } from "@/data/catalog";

type ApiProduct = {
  id: string; name: string; brand: string; category: Product["category"]; gender: Product["gender"];
  price: number | string; compare_at_price?: number | string | null; rating: number; review_count: number;
  stock: number; sizes: number[]; colors: string[]; images: string[]; description: string;
  tag?: Product["tag"] | null; featured: boolean; is_active?: boolean;
};

type ApiOrderItem = { id?: number; product_id?: string | null; product_name: string; brand: string; price: number | string; size: number; color: string; qty: number; image: string };
type ApiOrder = {
  id: number;
  order_number: string;
  customer_name: string;
  email?: string;
  total: number | string;
  subtotal?: number | string;
  shipping?: number | string;
  tax?: number | string;
  status: OrderStatus;
  created_at: string;
  updated_at?: string;
  channel: Order["channel"];
  items: ApiOrderItem[];
};

export type CreateProductPayload = {
  id?: string;
  name: string;
  brand: string;
  category: string;
  gender?: string;
  price: number;
  compare_at_price?: number | null;
  rating?: number;
  review_count?: number;
  stock?: number;
  sizes?: number[];
  colors?: string[];
  images?: string[];
  description?: string;
  tag?: string | null;
  featured?: boolean;
  is_active?: boolean;
};

const mapProduct = (p: ApiProduct): Product => ({
  id: p.id,
  name: p.name,
  brand: p.brand,
  category: p.category,
  gender: p.gender,
  price: Number(p.price),
  compareAtPrice: p.compare_at_price != null ? Number(p.compare_at_price) : undefined,
  rating: Number(p.rating),
  reviewCount: p.review_count,
  stock: p.stock,
  sizes: (p.sizes || []).map(Number),
  colors: p.colors || [],
  images: p.images || [],
  description: p.description || "",
  tag: (p.tag as Product["tag"]) || undefined,
  featured: !!p.featured,
  isActive: p.is_active !== false,
});

// The API stores naive UTC datetimes; mark them as UTC so browsers don't read them as local time.
const asUtc = (value?: string) => {
  if (!value) return undefined;
  const v = String(value);
  return /[zZ]|[+-]\d{2}:?\d{2}$/.test(v) ? v : `${v}Z`;
};

export type ProductSales = { productId: string; name: string; brand: string; image: string; units: number; revenue: number };

export type ProductUpdatePayload = (Partial<Product> & { isActive?: boolean }) | Partial<CreateProductPayload>;

const toProductPayload = (p: ProductUpdatePayload) => {
  const out: Record<string, unknown> = {};
  const map: Record<string, string> = { compareAtPrice: "compare_at_price", reviewCount: "review_count", isActive: "is_active" };
  for (const [key, value] of Object.entries(p)) {
    if (value === undefined || key === "id") continue;
    out[map[key] ?? key] = value;
  }
  if ("compareAtPrice" in p && p.compareAtPrice === undefined) out.compare_at_price = null;
  return out;
};

const mapOrder = (o: ApiOrder): Order => ({
  id: o.order_number || String(o.id),
  numericId: Number(o.id),
  customer: o.customer_name,
  email: o.email,
  items: (o.items || []).map((i) => ({
    productId: i.product_id || "",
    name: i.product_name,
    brand: i.brand,
    price: Number(i.price),
    image: i.image,
    size: Number(i.size),
    color: i.color,
    qty: i.qty,
  })),
  total: Number(o.total),
  status: o.status,
  createdAt: asUtc(o.created_at) ?? "",
  updatedAt: asUtc(o.updated_at),
  channel: o.channel,
});

export const shopApi = {
  getProducts: async (params?: { q?: string; category?: string; featured?: boolean; includeInactive?: boolean }): Promise<Product[]> => {
    const qs = new URLSearchParams();
    if (params?.includeInactive) qs.set("include_inactive", "true");
    if (params?.q) qs.set("q", params.q);
    if (params?.category) qs.set("category", params.category);
    if (params?.featured !== undefined) qs.set("featured", String(params.featured));
    const data = await fetchApi(`/products/${qs.toString() ? `?${qs}` : ""}`);
    return (Array.isArray(data) ? data : []).map(mapProduct);
  },
  getProduct: async (id: string): Promise<Product> => {
    const data = await fetchApi(`/products/${encodeURIComponent(id)}`);
    return mapProduct(data);
  },
  createProduct: async (payload: CreateProductPayload) => fetchApi("/products/", { method: "POST", body: JSON.stringify(payload) }),
  updateProduct: async (id: string, payload: ProductUpdatePayload) =>
    fetchApi(`/products/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(toProductPayload(payload)) }),
  deleteProduct: async (id: string) => fetchApi(`/products/${encodeURIComponent(id)}`, { method: "DELETE" }),

  getOrders: async (): Promise<Order[]> => {
    const data = await fetchApi("/orders/");
    return (Array.isArray(data) ? data : []).map(mapOrder);
  },
  getMyOrders: async (): Promise<Order[]> => {
    const data = await fetchApi("/orders/my");
    return (Array.isArray(data) ? data : []).map(mapOrder);
  },
  trackOrder: async (orderNumber: string, email: string): Promise<Order> => {
    const qs = new URLSearchParams({ email });
    const data = await fetchApi(`/orders/track/${encodeURIComponent(orderNumber)}?${qs.toString()}`);
    return mapOrder(data);
  },
  createOrder: async (payload: { customer_name: string; email: string; address: string; city: string; state: string; zip_code: string; channel?: string; items: Array<{ product_id: string; product_name: string; brand: string; price: number; size: number; color: string; qty: number; image: string }> }) => {
    const data = await fetchApi("/orders/", { method: "POST", body: JSON.stringify(payload) });
    return mapOrder(data);
  },
  updateOrderStatus: async (orderNumberOrId: string, status: OrderStatus, numericId?: number): Promise<Order> => {
    const id = numericId ?? orderNumberOrId;
    const data = await fetchApi(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    return mapOrder(data);
  },
  getDashboard: async (): Promise<DashboardStats & { topProducts: ProductSales[] }> => {
    const data = await fetchApi("/analytics/dashboard");
    return {
      totalRevenue: Number(data.total_revenue ?? data.totalRevenue ?? 0),
      totalOrders: Number(data.total_orders ?? data.totalOrders ?? 0),
      avgOrderValue: Number(data.avg_order_value ?? data.avgOrderValue ?? 0),
      lowStockCount: Number(data.low_stock_count ?? data.lowStockCount ?? 0),
      totalProducts: Number(data.total_products ?? data.totalProducts ?? 0),
      conversionRate: Number(data.conversion_rate ?? data.conversionRate ?? 0),
      topProducts: (data.top_products ?? []).map((t: { product_id: string; name: string; brand: string; image: string; units: number; revenue: number }) => ({
        productId: t.product_id,
        name: t.name,
        brand: t.brand,
        image: t.image,
        units: Number(t.units),
        revenue: Number(t.revenue),
      })),
    };
  },
};

export const authApi = {
  login: async (email: string, password: string) => {
    const body = new URLSearchParams();
    body.set("username", email);
    body.set("password", password);
    const res = await fetch(`${import.meta.env.VITE_API_URL ?? "/api/v1"}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!res.ok) {
      let detail = "Login failed";
      try { const err = await res.json(); detail = err.detail || detail; } catch {}
      throw new Error(detail);
    }
    return res.json() as Promise<{ access_token: string; token_type: string; role: string; name: string; email: string }>;
  },
  register: async (name: string, email: string, password: string) => {
    return fetchApi("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) });
  },
  me: async () => fetchApi("/auth/me"),
};

export type { ApiOrder };
