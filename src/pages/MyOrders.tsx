import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Package, RefreshCw } from "lucide-react";
import { formatCurrency } from "@/data/catalog";
import { useMyOrders } from "@/hooks/useShop";
import { useAuth } from "@/contexts/AuthContext";
import { StorefrontHeader } from "@/components/layout/StorefrontHeader";
import { formatOrderDate, OrderStatusBadge } from "@/components/orders/OrderStatus";

export default function MyOrders() {
  const { user } = useAuth();
  const { data: orders = [], isLoading, isFetching, error, refetch } = useMyOrders();

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-gray-900">
      <StorefrontHeader />

      <main className="max-w-5xl mx-auto px-6 md:px-8 py-10">
        <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to shop
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Your account</p>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">My orders</h1>
            <p className="text-sm text-gray-500 mt-2">
              Signed in as {user?.email}. Status updates from our admin team appear here automatically.
            </p>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border-2 border-black rounded-lg text-xs font-semibold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-black rounded-xl text-sm text-red-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            Could not load your orders. Make sure you're signed in and the backend is running.
          </div>
        )}

        {isLoading && (
          <div className="py-20 flex items-center justify-center text-sm text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading orders...
          </div>
        )}

        {!isLoading && !error && orders.length === 0 && (
          <div className="bg-white border-2 border-black rounded-2xl p-12 text-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="w-14 h-14 bg-muted border-2 border-black rounded-xl flex items-center justify-center mx-auto mb-4">
              <Package className="w-6 h-6 text-gray-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h2>
            <p className="text-sm text-gray-500 mb-6">When you check out, your orders and their live status will show up here.</p>
            <Link to="/shop" className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl border-2 border-black font-semibold text-sm shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              Shop shoes
            </Link>
          </div>
        )}

        {!isLoading && !error && orders.length > 0 && (
          <div className="space-y-5">
            <p className="text-[11px] text-gray-400">Auto-refreshes every 15 seconds while this page is open.</p>
            {orders.map((order) => (
              <div key={order.id} className="bg-white border-2 border-black rounded-2xl overflow-hidden shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]">
                <div className="px-5 py-4 sm:px-6 border-b-2 border-black flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-lg font-black text-gray-900">{order.id}</h2>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-gray-500">Placed {formatOrderDate(order.createdAt)}</p>
                </div>

                <div className="p-5 sm:p-6 grid md:grid-cols-[1fr_auto] gap-6">
                  <div className="space-y-3">
                    {order.items.map((item, index) => (
                      <div key={`${item.productId}-${index}`} className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg border-2 border-black overflow-hidden bg-muted shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                          <p className="text-xs text-gray-500">US {item.size} · {item.color} · Qty {item.qty}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="md:text-right flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-gray-400 font-semibold">Order total</p>
                      <p className="text-2xl font-black text-gray-900">{formatCurrency(order.total)}</p>
                      <p className="text-[11px] text-gray-500 mt-1">Updated {formatOrderDate(order.updatedAt)}</p>
                    </div>
                    <Link
                      to={`/track?order=${encodeURIComponent(order.id)}&email=${encodeURIComponent(order.email || user?.email || "")}`}
                      className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white border-2 border-black rounded-lg text-xs font-semibold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                    >
                      Track this order
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
