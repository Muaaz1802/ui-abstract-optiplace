import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Loader2, PackageSearch, RefreshCw, Search } from "lucide-react";
import { formatCurrency } from "@/data/catalog";
import { useTrackOrder } from "@/hooks/useShop";
import { StorefrontHeader } from "@/components/layout/StorefrontHeader";
import { OrderStatusBadge, OrderStatusTimeline } from "@/components/orders/OrderStatus";

export default function TrackOrder() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrder = searchParams.get("order") ?? "";
  const initialEmail = searchParams.get("email") ?? "";

  const [form, setForm] = useState({ order: initialOrder, email: initialEmail });
  const [submitted, setSubmitted] = useState<{ order: string; email: string } | null>(
    initialOrder && initialEmail ? { order: initialOrder, email: initialEmail } : null
  );

  const { data: order, isLoading, isFetching, error, refetch } = useTrackOrder(submitted?.order, submitted?.email);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const next = { order: form.order.trim().toUpperCase(), email: form.email.trim().toLowerCase() };
    setSubmitted(next);
    setSearchParams({ order: next.order, email: next.email });
  };

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-gray-900">
      <StorefrontHeader />

      <main className="max-w-4xl mx-auto px-6 md:px-8 py-10">
        <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to shop
        </Link>

        <div className="mb-8">
          <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Order tracking</p>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Where's my order?</h1>
          <p className="text-sm text-gray-500 mt-2">
            Enter your order number and the email you used at checkout. Status updates from our admin team appear here automatically.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border-2 border-black rounded-2xl p-6 shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] mb-8">
          <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-4 items-end">
            <label className="block">
              <span className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5 block">Order number</span>
              <input
                value={form.order}
                onChange={(e) => setForm({ ...form, order: e.target.value })}
                placeholder="ORD-1234"
                required
                className="w-full px-3 py-2.5 text-sm bg-[#f5f5f4] border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 uppercase"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5 block">Checkout email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                required
                className="w-full px-3 py-2.5 text-sm bg-[#f5f5f4] border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </label>
            <button
              type="submit"
              disabled={isFetching}
              className="h-[42px] px-5 inline-flex items-center justify-center gap-2 bg-gray-900 text-white border-2 border-black rounded-lg text-sm font-semibold shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all disabled:opacity-70"
            >
              <Search className="w-4 h-4" /> Track
            </button>
          </div>
        </form>

        {!submitted && (
          <div className="bg-white/60 border-2 border-dashed border-black rounded-2xl p-10 text-center">
            <div className="w-12 h-12 bg-white border-2 border-black rounded-xl flex items-center justify-center mx-auto mb-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <PackageSearch className="w-5 h-5 text-primary" />
            </div>
            <p className="text-sm font-semibold text-gray-900">Your order status will show up here.</p>
            <p className="text-xs text-gray-500 mt-1">You can also view all your orders in one place.</p>
            <Link to="/my-orders" className="inline-flex mt-5 px-4 py-2 bg-white text-gray-800 border-2 border-black rounded-lg text-xs font-semibold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              View my orders
            </Link>
          </div>
        )}

        {submitted && isLoading && (
          <div className="py-16 flex items-center justify-center text-sm text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin mr-2" /> Looking up your order...
          </div>
        )}

        {submitted && error && (
          <div className="bg-white border-2 border-black rounded-2xl p-8 text-center shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-base font-bold text-gray-900 mb-2">We couldn't find that order</p>
            <p className="text-sm text-gray-500">Check the order number and email, then try again.</p>
            <button onClick={() => refetch()} className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-800 border-2 border-black rounded-lg text-xs font-semibold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
              <RefreshCw className="w-3.5 h-3.5" /> Try again
            </button>
          </div>
        )}

        {submitted && order && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-2xl font-black text-gray-900">{order.id}</h2>
                <OrderStatusBadge status={order.status} />
              </div>
              <button
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 px-3 py-2 bg-white text-gray-700 border-2 border-black rounded-lg text-xs font-semibold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] disabled:opacity-60"
                disabled={isFetching}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> Refresh status
              </button>
            </div>

            <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]">
              <OrderStatusTimeline status={order.status} createdAt={order.createdAt} updatedAt={order.updatedAt} />
              <p className="mt-4 text-[11px] text-gray-400">
                This page refreshes automatically every 15 seconds while open, so admin updates appear without a reload.
              </p>
            </div>

            <div className="bg-white border-2 border-black rounded-2xl overflow-hidden shadow-[5px_5px_0px_0px_rgba(0,0,0,1)]">
              <div className="px-6 py-4 border-b-2 border-black flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">Order details</h3>
                <span className="text-xs text-gray-500">{order.items.reduce((sum, item) => sum + item.qty, 0)} items · {formatCurrency(order.total)}</span>
              </div>
              <div className="divide-y divide-black/10">
                {order.items.map((item, index) => (
                  <div key={`${item.productId}-${index}`} className="p-4 sm:p-5 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-lg border-2 border-black overflow-hidden bg-muted shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">US {item.size} · {item.color} · Qty {item.qty}</p>
                    </div>
                    <p className="text-sm font-bold text-gray-900">{formatCurrency(item.price * item.qty)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/shop" className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl border-2 border-black font-semibold text-sm">
                Continue shopping
              </Link>
              <Link to="/my-orders" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-gray-800 rounded-xl border-2 border-black font-semibold text-sm">
                My orders
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
