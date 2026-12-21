import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, ShoppingBag, Star, Truck, ShieldCheck, Loader2 } from "lucide-react";
import { formatCurrency, getDiscountPercent } from "@/data/catalog";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import { useProduct, useProducts } from "@/hooks/useShop";
import { StorefrontHeader } from "@/components/layout/StorefrontHeader";

export default function ProductDetail() {
  const { productId } = useParams();
  const { data: product, isLoading, error } = useProduct(productId);
  const { data: allProducts = [] } = useProducts();
  const { addItem } = useCart();
  const { toast } = useToast();
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [activeImage, setActiveImage] = useState(0);

  const related = useMemo(() => allProducts.filter((p) => p.id !== product?.id && p.category === product?.category).slice(0, 4), [allProducts, product]);

  if (isLoading) {
    return <div className="min-h-screen bg-[#f5f5f4] text-gray-900 flex items-center justify-center text-gray-500"><Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#f5f5f4] text-gray-900 flex items-center justify-center p-6">
        <div className="bg-white border-2 border-black rounded-2xl p-10 text-center shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] max-w-md">
          <h1 className="text-2xl font-black text-gray-900 mb-2">Product not found</h1>
          <p className="text-sm text-gray-500 mb-6">This shoe may have sold out or moved.</p>
          <Link to="/shop" className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl border-2 border-black font-semibold text-sm">Back to shop</Link>
        </div>
      </div>
    );
  }

  const color = selectedColor || product.colors[0];
  const discount = getDiscountPercent(product.price, product.compareAtPrice);

  const handleAdd = () => {
    if (!selectedSize) {
      toast({ title: "Select a size", description: "Please choose a size before adding to cart.", variant: "destructive" as any });
      return;
    }
    addItem({ productId: product.id, name: product.name, brand: product.brand, price: product.price, image: product.images[0], size: selectedSize, color, qty: 1 });
    toast({ title: "Added to cart", description: `${product.name} (US ${selectedSize}) is in your bag.` });
  };

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-gray-900">
      <StorefrontHeader />

      <main className="max-w-6xl mx-auto px-6 md:px-8 py-8">
        <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to shop
        </Link>

        <div className="grid lg:grid-cols-2 gap-10">
          <div>
            <div className="aspect-square bg-white border-2 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] relative">
              <img src={product.images[activeImage] || product.images[0]} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />
              {product.tag && <span className="absolute top-4 left-4 px-3 py-1.5 bg-white border-2 border-black rounded-full text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">{product.tag}</span>}
              {discount > 0 && <span className="absolute top-4 right-4 px-3 py-1.5 bg-primary text-white border-2 border-black rounded-full text-xs font-bold">-{discount}%</span>}
            </div>
            <div className="grid grid-cols-4 gap-3 mt-4">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)} className={`aspect-square rounded-xl border-2 overflow-hidden ${i === activeImage ? "border-primary shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "border-black/20 hover:border-black"}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">{product.brand} · {product.category}</p>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight mb-3">{product.name}</h1>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-sm font-semibold text-gray-800">{product.rating}</span>
              </div>
              <span className="text-sm text-gray-400">({product.reviewCount} reviews)</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${product.stock === 0 ? "bg-red-50 text-red-600 border-red-200" : product.stock < 12 ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                {product.stock === 0 ? "Out of stock" : product.stock < 12 ? `Low stock (${product.stock} left)` : "In stock"}
              </span>
            </div>
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-3xl font-black text-gray-900">{formatCurrency(product.price)}</span>
              {product.compareAtPrice && <span className="text-lg text-gray-400 line-through">{formatCurrency(product.compareAtPrice)}</span>}
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">{product.description}</p>

            <div className="mb-6">
              <p className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Color: <span className="font-medium text-gray-500 normal-case tracking-normal">{color}</span></p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button key={c} onClick={() => setSelectedColor(c)} className={`px-3 py-2 rounded-lg text-xs font-semibold border-2 transition-all ${color === c ? "bg-gray-900 text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)]" : "bg-white text-gray-700 border-black/20 hover:border-black"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold text-gray-900 uppercase tracking-wider">Select size (US)</p>
                {selectedSize && <span className="text-xs text-primary font-medium flex items-center gap-1"><Check className="w-3 h-3" /> Size {selectedSize}</span>}
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                {product.sizes.map((s) => (
                  <button key={s} onClick={() => setSelectedSize(s)} className={`py-2.5 rounded-lg text-sm font-semibold border-2 transition-all ${selectedSize === s ? "bg-primary text-white border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "bg-white text-gray-800 border-black/20 hover:border-black"}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 mb-8">
              <button onClick={handleAdd} disabled={product.stock === 0} className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-xl font-semibold text-sm hover:bg-gray-800 transition-all border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <ShoppingBag className="w-4 h-4" /> {product.stock === 0 ? "Sold out" : "Add to cart"}
              </button>
              <Link to="/cart" className="inline-flex items-center justify-center px-5 py-3.5 bg-white text-gray-800 rounded-xl font-semibold text-sm border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all">
                View cart
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-3 p-4 bg-white border-2 border-black rounded-xl">
                <Truck className="w-4 h-4 text-primary mt-0.5" />
                <div><p className="text-xs font-bold text-gray-900">Free shipping</p><p className="text-[11px] text-gray-500 mt-0.5">On orders over $100</p></div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-white border-2 border-black rounded-xl">
                <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5" />
                <div><p className="text-xs font-bold text-gray-900">30-day returns</p><p className="text-[11px] text-gray-500 mt-0.5">No-stress exchanges</p></div>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">You may also like</p>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">More in {product.category}</h2>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((p) => (
                <Link key={p.id} to={`/shop/${p.id}`} className="bg-white rounded-2xl border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all group">
                  <div className="aspect-square bg-muted relative overflow-hidden">
                    <img src={p.images[0]} alt={p.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] text-gray-500 font-medium uppercase tracking-wide">{p.brand}</p>
                    <p className="mt-1 text-sm font-bold text-gray-900">{p.name}</p>
                    <p className="mt-2 text-base font-black text-gray-900">{formatCurrency(p.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
