import { mockProducts, mockOrders, mockDashboardStats } from "@/data/catalog";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api/v1";
// Set to false to use the FastAPI backend (Vite proxies /api -> :8000)
const USE_MOCK_DATA = false;

export const AUTH_EXPIRED_EVENT = "sole:auth-expired";

const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem("sole_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchApi = async (endpoint: string, options: RequestInit = {}) => {
  if (USE_MOCK_DATA) {
    await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 200));
    const method = (options.method || "GET").toUpperCase();

    if (endpoint.match(/\/products\/[^/]+$/)) {
      const id = endpoint.split("/products/")[1].split("?")[0];
      const product = mockProducts.find((p) => p.id === id);
      if (!product) throw new Error("Product not found");
      return product;
    }
    if (endpoint.startsWith("/products")) return mockProducts;

    if (endpoint.match(/\/orders\/[^/]+$/) && method === "GET") {
      const id = endpoint.split("/orders/")[1].split("?")[0];
      const order = mockOrders.find((o) => o.id === id);
      if (!order) throw new Error("Order not found");
      return order;
    }
    if (endpoint.startsWith("/orders") && method === "GET") return mockOrders;
    if (endpoint.startsWith("/orders") && method === "POST") {
      const body = options.body ? JSON.parse(String(options.body)) : {};
      return { id: Math.floor(Math.random() * 10000), order_number: `ORD-${Math.floor(1000 + Math.random() * 9000)}`, created_at: new Date().toISOString(), status: "placed", channel: "web", subtotal: 0, shipping: 0, tax: 0, total: 0, ...body };
    }
    if (endpoint.includes("/analytics/dashboard")) return mockDashboardStats;
    console.log("Mock API: Unhandled endpoint", endpoint, method);
    return method === "DELETE" ? { success: true } : null;
  }

  const url = `${API_BASE_URL}${endpoint}`;
  const headers: Record<string, string> = { "Content-Type": "application/json", ...getAuthHeaders(), ...(options.headers as Record<string, string> || {}) };
  const response = await fetch(url, { ...options, headers });
  if (response.status === 401 && headers.Authorization) {
    // Token expired or invalid: let AuthContext clear the session.
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }
  if (!response.ok) {
    let detail = response.statusText;
    try {
      const err = await response.json();
      if (typeof err.detail === "string") detail = err.detail;
      else if (Array.isArray(err.detail)) detail = err.detail.map((d: { msg?: string }) => d.msg).filter(Boolean).join("; ") || detail;
    } catch { /* ignore */ }
    throw new Error(detail || `API Error: ${response.status}`);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : null;
};
