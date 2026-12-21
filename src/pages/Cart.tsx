import { Link } from "react-router-dom";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { formatCurrency } from "@/data/catalog";
import { StorefrontHeader } from "@/components/layout/StorefrontHeader";

export default function CartPage() {
  const { items, removeItem, updateQty, subtotal, count, clearCart } = useCart();
  const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 12;
  const total = subtotal + shipping;

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-gray-900">
      <StorefrontHeader />

      <main className="max-w-6xl mx-auto px-6 md:px-8 py-10">
        <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> Continue shopping
        </Link>
        <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-8">Your cart</h1>

        {items.length === 0 ? (
          <div className="bg-white border-2 border-black rounded-2xl p-12 text-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <div className="w-14 h-14 bg-muted border-2 border-black rounded-xl flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-6 h-6 text-gray-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-sm text-gray-500 mb-6">Find a pair you'll love and make it yours.</p>
            <Link to="/shop" className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl border-2 border-black font-semibold text-sm shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">Shop shoes</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{count} item{count !== 1 ? "s" : ""}</p>
                <button onClick={clearCart} className="text-xs font-medium text-gray-500 hover:text-destructive underline underline-offset-2">Clear cart</button>
              </div>
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}-${item.color}`} className="bg-white border-2 border-black rounded-2xl p-4 sm:p-5 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex gap-4">
                  <Link to={`/shop/${item.productId}`} className="w-28 h-28 sm:w-32 sm:h-32 bg-muted rounded-xl border-2 border-black overflow-hidden shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-gray-500 font-medium uppercase tracking-wide">{item.brand}</p>
                        <Link to={`/shop/${item.productId}`} className="text-sm sm:text-base font-bold text-gray-900 hover:text-primary">{item.name}</Link>
                        <p className="text-xs text-gray-500 mt-1">Color: {item.color} · Size: US {item.size}</p>
                      </div>
                      <button onClick={() => removeItem(item.productId, item.size, item.color)} className="p-2 text-gray-400 hover:text-destructive hover:bg-red-50 rounded-lg transition-colors" aria-label="Remove item">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-4 gap-3">
                      <div className="inline-flex items-center border-2 border-black rounded-lg overflow-hidden bg-[#f5f5f4]">
                        <button onClick={() => updateQty(item.productId, item.size, item.color, item.qty - 1)} className="h-8 w-8 flex items-center justify-center hover:bg-gray-200 transition-colors"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="w-9 text-center text-sm font-semibold">{item.qty}</span>
                        <button onClick={() => updateQty(item.productId, item.size, item.color, item.qty + 1)} className="h-8 w-8 flex items-center justify-center hover:bg-gray-200 transition-colors"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                      <p className="text-base font-black text-gray-900">{formatCurrency(item.price * item.qty)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white border-2 border-black rounded-2xl p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] lg:sticky lg:top-28">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between text-gray-600"><span>Subtotal</span><span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span></div>
                <div className="flex items-center justify-between text-gray-600"><span>Shipping</span><span className="font-medium text-gray-900">{shipping === 0 ? <span className="text-emerald-600">Free</span> : formatCurrency(shipping)}</span></div>
                <div className="flex items-center justify-between text-gray-600"><span>Tax</span><span className="font-medium text-gray-900">Calculated at checkout</span></div>
              </div>
              <div className="border-t-2 border-black my-4" />
              <div className="flex items-center justify-between mb-5">
                <span className="text-sm font-bold text-gray-900">Total</span>
                <span className="text-xl font-black text-gray-900">{formatCurrency(total)}</span>
              </div>
              {shipping > 0 && <p className="text-[11px] text-gray-500 mb-4 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">Add {formatCurrency(100 - subtotal)} more for free shipping.</p>}
              <Link to="/checkout" className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl border-2 border-black font-semibold text-sm shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
                Checkout
              </Link>
              <p className="text-[11px] text-gray-400 text-center mt-3">Secure checkout · Free returns within 30 days</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
