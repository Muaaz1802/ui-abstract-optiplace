import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Footprints, Lock, Loader2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { formatCurrency } from "@/data/catalog";
import { useCreateOrder } from "@/hooks/useShop";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const [placed, setPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [placedTotal, setPlacedTotal] = useState<number | null>(null);
  const { toast } = useToast();
  const createOrder = useCreateOrder();

  const { user } = useAuth();
  const [firstName = "", ...rest] = (user?.name ?? "").split(" ");
  const [form, setForm] = useState({ firstName, lastName: rest.join(" "), email: user?.email ?? "", address: "", city: "", state: "", zip: "" });
  // Mirrors the backend pricing in backend/app/routers/orders.py (the server total is authoritative).
  const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 12;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = Math.round((subtotal + shipping + tax) * 100) / 100;

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const order = await createOrder.mutateAsync({
        customer_name: `${form.firstName} ${form.lastName}`.trim(),
        email: form.email,
        address: form.address,
        city: form.city,
        state: form.state,
        zip_code: form.zip,
        channel: "web",
        items: items.map((i) => ({ product_id: i.productId, product_name: i.name, brand: i.brand, price: i.price, size: i.size, color: i.color, qty: i.qty, image: i.image })),
      });
      setOrderNumber(order.id);
      setPlacedTotal(order.total);
      setPlaced(true);
      clearCart();
    } catch (err: any) {
      toast({ title: "Checkout failed", description: err?.message || "Could not place order.", variant: "destructive" as any });
    }
  };

  if (placed) {
    return (
      <div className="min-h-screen bg-[#f5f5f4] text-gray-900 flex items-center justify-center p-6">
        <div className="bg-white border-2 border-black rounded-2xl p-10 text-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-md w-full">
          <div className="w-14 h-14 bg-emerald-50 border-2 border-black rounded-xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 mb-2">Order placed!</h1>
          <p className="text-sm text-gray-500 mb-1">Thanks for shopping with Sole Studio.</p>
          {orderNumber && <p className="text-sm font-semibold text-gray-800 mb-2">Order {orderNumber}{placedTotal != null ? ` · ${formatCurrency(placedTotal)}` : ""}</p>}
          <p className="text-[11px] text-gray-500">You can track its status anytime with this order number and email.</p>
          <div className="flex flex-wrap gap-3 justify-center mt-6">
            {orderNumber && (
              <Link
                to={`/track?order=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(form.email)}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl border-2 border-black font-semibold text-sm"
              >
                Track this order
              </Link>
            )}
            <Link to="/shop" className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl border-2 border-black font-semibold text-sm">Continue shopping</Link>
            <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-gray-800 rounded-xl border-2 border-black font-semibold text-sm">Home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-gray-900">
      <div className="sticky top-0 z-50 pt-4 pb-3 px-4 md:px-8 bg-[#f5f5f4]/90 backdrop-blur-sm">
        <nav className="max-w-6xl mx-auto bg-white rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] py-3 px-5 md:px-8 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center border border-black/20"><Footprints className="w-4 h-4 text-white" /></div>
            <span className="text-sm font-bold text-gray-900 tracking-tight">Sole Studio</span>
          </Link>
          <div className="flex items-center gap-2 text-xs text-gray-500 font-medium"><Lock className="w-3.5 h-3.5" /> Secure checkout</div>
        </nav>
      </div>

      <main className="max-w-6xl mx-auto px-6 md:px-8 py-10">
        <Link to="/cart" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to cart
        </Link>
        <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-8">Checkout</h1>

        {items.length === 0 ? (
          <div className="bg-white border-2 border-black rounded-2xl p-10 text-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-sm text-gray-600 mb-4">Your cart is empty.</p>
            <Link to="/shop" className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl border-2 border-black font-semibold text-sm">Shop shoes</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">
            <form onSubmit={placeOrder} className="space-y-5">
              <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <h2 className="text-base font-bold text-gray-900 mb-4">Contact</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="block"><span className="text-xs font-semibold text-gray-700 mb-1.5 block">First name</span><input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#f5f5f4] border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>
                  <label className="block"><span className="text-xs font-semibold text-gray-700 mb-1.5 block">Last name</span><input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#f5f5f4] border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>
                </div>
                <label className="block mt-4"><span className="text-xs font-semibold text-gray-700 mb-1.5 block">Email</span><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#f5f5f4] border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>
              </div>

              <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <h2 className="text-base font-bold text-gray-900 mb-4">Shipping address</h2>
                <label className="block"><span className="text-xs font-semibold text-gray-700 mb-1.5 block">Address</span><input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#f5f5f4] border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>
                <div className="grid sm:grid-cols-3 gap-4 mt-4">
                  <label className="block"><span className="text-xs font-semibold text-gray-700 mb-1.5 block">City</span><input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#f5f5f4] border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>
                  <label className="block"><span className="text-xs font-semibold text-gray-700 mb-1.5 block">State</span><input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#f5f5f4] border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>
                  <label className="block"><span className="text-xs font-semibold text-gray-700 mb-1.5 block">ZIP</span><input required value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#f5f5f4] border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>
                </div>
              </div>

              <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <h2 className="text-base font-bold text-gray-900 mb-2">Payment</h2>
                <p className="text-xs text-gray-500 mb-4">Demo checkout — no real payment is collected.</p>
                <label className="block"><span className="text-xs font-semibold text-gray-700 mb-1.5 block">Card number</span><input placeholder="4242 4242 4242 4242" className="w-full px-3 py-2.5 text-sm bg-[#f5f5f4] border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20" /></label>
              </div>

              <button type="submit" disabled={createOrder.isPending} className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-xl border-2 border-black font-semibold text-sm shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all disabled:opacity-70">
                {createOrder.isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Placing order...</> : `Place order · ${formatCurrency(total)}`}
              </button>
            </form>

            <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] lg:sticky lg:top-28">
              <h2 className="text-lg font-bold text-gray-900 mb-4">In your bag</h2>
              <div className="space-y-4 mb-5">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-3">
                    <div className="w-16 h-16 bg-muted rounded-lg border-2 border-black overflow-hidden shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                      <p className="text-[11px] text-gray-500">US {item.size} · {item.color} · Qty {item.qty}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900">{formatCurrency(item.price * item.qty)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-black my-4" />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{shipping === 0 ? "Free" : formatCurrency(shipping)}</span></div>
                <div className="flex justify-between text-gray-600"><span>Estimated tax</span><span>{formatCurrency(tax)}</span></div>
                <div className="flex justify-between text-gray-900 font-bold pt-2 border-t border-gray-200"><span>Total</span><span>{formatCurrency(total)}</span></div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
