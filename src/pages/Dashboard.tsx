import { DollarSign, ShoppingBag, Package, AlertTriangle, TrendingUp, BarChart3, ArrowUpRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { formatCurrency, getStockStatus } from "@/data/catalog";
import { useDashboardStats, useOrders, useProducts } from "@/hooks/useShop";
import { useAuth } from "@/contexts/AuthContext";
import { formatOrderDate } from "@/components/orders/OrderStatus";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading, error: statsError } = useDashboardStats();
  const { data: orders = [] } = useOrders();
  const { data: products = [] } = useProducts();
  const recentOrders = orders.slice(0, 5);
  const lowStock = products.filter((p) => getStockStatus(p.stock) !== "in");

  const metricCards = [
    { label: "Total Revenue", value: formatCurrency(stats?.totalRevenue ?? 0), icon: <DollarSign size={18} />, iconBg: "bg-primary/10", iconColor: "text-primary", note: "From active orders" },
    { label: "Total Orders", value: stats?.totalOrders ?? 0, icon: <ShoppingBag size={18} />, iconBg: "bg-blue-500/10", iconColor: "text-blue-500", note: "All channels" },
    { label: "Avg Order Value", value: formatCurrency(stats?.avgOrderValue ?? 0), icon: <TrendingUp size={18} />, iconBg: "bg-emerald-500/10", iconColor: "text-emerald-600", note: "Per order" },
    { label: "Products", value: stats?.totalProducts ?? 0, icon: <Package size={18} />, iconBg: "bg-amber-500/10", iconColor: "text-amber-600", note: "In catalog" },
    { label: "Low / Out of Stock", value: (stats?.lowStockCount ?? 0) + products.filter(p => p.stock === 0).length, icon: <AlertTriangle size={18} />, iconBg: "bg-destructive/10", iconColor: "text-destructive", note: "Needs attention" },
    { label: "Conversion Rate", value: `${stats?.conversionRate ?? 0}%`, icon: <BarChart3 size={18} />, iconBg: "bg-pink-500/10", iconColor: "text-pink-500", note: "Storefront (demo)" },
  ];

  const statusStyle: Record<string, string> = {
    placed: "bg-sky-500/10 text-sky-600 border-sky-600/30",
    processing: "bg-amber-500/10 text-amber-600 border-amber-600/30",
    shipped: "bg-blue-500/10 text-blue-600 border-blue-600/30",
    delivered: "bg-emerald-500/10 text-emerald-600 border-emerald-600/30",
    cancelled: "bg-destructive/10 text-destructive border-destructive/30",
    returned: "bg-muted text-muted-foreground border-black/20",
  };

  const topProducts = stats?.topProducts ?? [];
  const maxRevenue = Math.max(...topProducts.map((p) => p.revenue), 1);

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col bg-background">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="bg-card border-b-2 border-black px-6 py-5 shrink-0">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Store performance at a glance{user ? ` · signed in as ${user.role}` : ""}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/shop" className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-background text-muted-foreground border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-muted transition-colors">
              View storefront <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-background text-muted-foreground border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              Live
            </div>
          </div>
        </div>
      </motion.div>

      <div className="flex-1 overflow-auto p-6 max-w-[1600px] mx-auto w-full space-y-6">
        {statsError && (
          <div className="p-4 bg-red-50 border-2 border-black rounded-xl text-sm text-red-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            Could not load dashboard stats. Make sure the backend is running and you are signed in as an admin/staff user.
          </div>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {metricCards.map((metric, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05, duration: 0.35 }}
              className="bg-card rounded-xl border-2 border-black p-5 flex flex-col justify-between shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
              <div className="flex justify-between items-start mb-3">
                <p className="text-xs font-medium text-muted-foreground">{metric.label}</p>
                <div className={`w-9 h-9 rounded-lg border-2 border-black ${metric.iconBg} ${metric.iconColor} flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]`}>
                  {metric.icon}
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold tracking-tight text-foreground">{statsLoading ? "—" : metric.value}</div>
                <p className="text-[10px] text-muted-foreground mt-1">{metric.note}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
          <div className="bg-card rounded-xl border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="px-5 py-4 border-b-2 border-black flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Product performance</h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">Revenue by shoe from active orders</p>
              </div>
            </div>
            <div className="p-5 space-y-4">
              {topProducts.map((p) => {
                const pct = Math.max(4, Math.round((p.revenue / maxRevenue) * 100));
                return (
                  <div key={`${p.productId}-${p.name}`}>
                    <div className="flex items-center justify-between gap-3 mb-1.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={p.image} alt="" className="w-8 h-8 rounded-md border border-black/10 object-cover bg-muted shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                          <p className="text-[10px] text-muted-foreground">{p.brand} · {p.units} sold</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-foreground shrink-0">{formatCurrency(p.revenue)}</span>
                    </div>
                    <div className="h-2.5 bg-muted rounded-full overflow-hidden border border-black/10">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
              {!statsLoading && topProducts.length === 0 && <div className="text-sm text-muted-foreground py-6 text-center">No sales yet. Orders placed in the storefront will show up here.</div>}
            </div>
          </div>

          <div className="bg-card rounded-xl border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="px-5 py-4 border-b-2 border-black flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Inventory alerts</h2>
                <p className="text-[11px] text-muted-foreground mt-0.5">Low and out-of-stock items</p>
              </div>
              <Link to="/app/products" className="text-xs font-medium text-primary hover:underline">Manage</Link>
            </div>
            <div className="divide-y divide-black/10">
              {lowStock.map((p) => (
                <div key={p.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={p.images[0]} alt="" className="w-9 h-9 rounded-lg border border-black/10 object-cover bg-muted shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                      <p className="text-[10px] text-muted-foreground">{p.category}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border-2 ${p.stock === 0 ? "bg-destructive/10 text-destructive border-destructive/30" : "bg-amber-500/10 text-amber-700 border-amber-600/30"}`}>
                    {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  </span>
                </div>
              ))}
              {lowStock.length === 0 && <div className="px-5 py-8 text-sm text-muted-foreground text-center">No inventory alerts.</div>}
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="px-5 py-4 border-b-2 border-black flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Recent orders</h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">Latest customer purchases</p>
            </div>
            <Link to="/app/orders" className="text-xs font-medium text-primary hover:underline">View all</Link>
          </div>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b-2 border-black">
                <tr className="text-[11px] uppercase text-muted-foreground font-medium tracking-wider text-left">
                  <th className="pl-5 py-3">Order</th>
                  <th className="py-3">Customer</th>
                  <th className="py-3 text-center">Items</th>
                  <th className="py-3 text-center">Status</th>
                  <th className="py-3 text-right">Total</th>
                  <th className="py-3 pr-5 text-right">Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-black/10 last:border-b-0 hover:bg-muted/20 transition-colors">
                    <td className="pl-5 py-3.5 font-medium text-foreground">{o.id}</td>
                    <td className="py-3.5 text-muted-foreground">{o.customer}</td>
                    <td className="py-3.5 text-center text-muted-foreground">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                    <td className="py-3.5 text-center">
                      <span className={`inline-flex px-2 py-0.5 text-[11px] font-medium rounded-full border-2 ${statusStyle[o.status]}`}>{o.status}</span>
                    </td>
                    <td className="py-3.5 text-right font-semibold text-foreground">{formatCurrency(o.total)}</td>
                    <td className="py-3.5 pr-5 text-right text-muted-foreground">{formatOrderDate(o.createdAt, false)}</td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr><td colSpan={6} className="py-10 text-center text-sm text-muted-foreground">{statsLoading ? <span className="inline-flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading...</span> : "No orders yet."}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
