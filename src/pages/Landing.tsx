import { ArrowRight, Footprints, Truck, ShieldCheck, Star, Sparkles, BadgeCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { formatCurrency } from "@/data/catalog";
import { useQuickAdd } from "@/hooks/useQuickAdd";
import { StorefrontLogo, StorefrontNavActions, StorefrontNavLinks } from "@/components/layout/StorefrontHeader";
import { useProducts } from "@/hooks/useShop";

export default function Landing() {
  const quickAdd = useQuickAdd();
  const { data: products = [] } = useProducts();
  const featured = products.filter((p) => p.featured).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-gray-900 font-sans selection:bg-primary/20 selection:text-primary">
      <div className="sticky top-0 z-50 pt-4 pb-3 px-4 md:px-8 bg-[#f5f5f4]/90 backdrop-blur-sm">
        <motion.nav initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.45 }}
          className="max-w-6xl mx-auto bg-white rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] py-3 px-5 md:px-8 flex items-center justify-between gap-4">
          <StorefrontLogo />
          <div className="hidden md:flex items-center gap-6">
            <StorefrontNavLinks
              extra={<>
                <a href="#featured" className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">Featured</a>
                <a href="#why" className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">Why us</a>
              </>}
            />
          </div>
          <StorefrontNavActions />
        </motion.nav>
      </div>

      <div className="bg-primary overflow-hidden border-y-2 border-black">
        <motion.div initial={{ x: "0%" }} animate={{ x: "-50%" }} transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          className="whitespace-nowrap py-2.5 px-8 text-[10px] font-bold uppercase tracking-[0.35em] text-white">
          FREE SHIPPING OVER $100 • NEW DROPS EVERY WEEK • COMFORT THAT MOVES WITH YOU • 30-DAY RETURNS • FREE SHIPPING OVER $100 • NEW DROPS EVERY WEEK • COMFORT THAT MOVES WITH YOU • 30-DAY RETURNS •&nbsp;
        </motion.div>
      </div>

      <section className="relative py-16 lg:py-24 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />
        <div className="max-w-6xl mx-auto px-6 md:px-8 relative grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-[11px] font-semibold text-gray-600 mb-6 shadow-sm">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              The Spring '26 Collection is here
            </div>
            <h1 className="text-5xl lg:text-6xl font-black text-gray-900 mb-6 leading-[1.08] tracking-tight">
              Step into your <span className="text-primary">next era.</span>
            </h1>
            <p className="text-lg text-gray-500 mb-8 max-w-lg leading-relaxed font-medium">
              Premium shoes designed for movement, comfort, and everyday style. Find the pair that keeps up with you.
            </p>
            <div className="flex flex-wrap gap-3 mb-10">
              <Link to="/shop" className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl font-semibold text-sm hover:bg-gray-800 transition-all border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                Shop the collection <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#featured" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-700 border-2 border-black rounded-xl font-semibold text-sm hover:bg-gray-50 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <Sparkles className="w-4 h-4 text-primary" /> See featured
              </a>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-500 font-medium">
              <span className="flex items-center gap-1.5"><BadgeCheck className="w-4 h-4 text-emerald-500" />Authentic quality</span>
              <span className="flex items-center gap-1.5"><BadgeCheck className="w-4 h-4 text-emerald-500" />30-day returns</span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 30, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.2, duration: 0.7 }} className="relative">
            <div className="bg-white rounded-2xl border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
              <div className="aspect-[4/5] bg-muted relative">
                <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80&auto=format&fit=crop" alt="Featured running shoe" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute top-4 left-4 px-3 py-1.5 bg-white border-2 border-black rounded-full text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Bestseller</div>
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur border-2 border-black rounded-xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-gray-900">Air Stride Runner</p>
                    <p className="text-xs text-gray-500">Cloud comfort. Road ready.</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-primary">{formatCurrency(129)}</p>
                    <p className="text-[10px] text-gray-400 line-through">{formatCurrency(159)}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-4 -left-4 bg-white border-2 border-black rounded-xl px-4 py-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hidden md:flex items-center gap-3">
              <div className="flex -space-x-1">{[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}</div>
              <span className="text-xs font-semibold text-gray-700">4.8 (2k+ reviews)</span>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="featured" className="py-16 bg-white border-y-2 border-black">
        <div className="max-w-6xl mx-auto px-6 md:px-8">
          <div className="flex items-end justify-between gap-4 mb-10 flex-wrap">
            <div>
              <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Featured drops</p>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">Made to be worn.</h2>
            </div>
            <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-primary transition-colors">View all shoes <ArrowRight className="w-4 h-4" /></Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((p, idx) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.05 }}
                className="bg-[#f5f5f4] rounded-2xl border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all group">
                <Link to={`/shop/${p.id}`} className="block aspect-square bg-muted relative overflow-hidden">
                  <img src={p.images[0]} alt={p.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {p.tag && <span className="absolute top-3 left-3 px-2.5 py-1 bg-white border-2 border-black rounded-full text-[10px] font-bold uppercase">{p.tag}</span>}
                </Link>
                <div className="p-4">
                  <p className="text-[11px] text-gray-500 font-medium uppercase tracking-wide">{p.brand} · {p.category}</p>
                  <Link to={`/shop/${p.id}`} className="block mt-1 text-sm font-bold text-gray-900 hover:text-primary transition-colors">{p.name}</Link>
                  <div className="flex items-center justify-between mt-3 gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-black text-gray-900">{formatCurrency(p.price)}</span>
                      {p.compareAtPrice && <span className="text-xs text-gray-400 line-through">{formatCurrency(p.compareAtPrice)}</span>}
                    </div>
                    <button disabled={p.stock === 0} onClick={() => quickAdd(p)}
                      className="h-8 px-3 bg-primary text-white text-[11px] font-bold rounded-lg border-2 border-black hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">{p.stock === 0 ? "Sold out" : "Quick add"}</button>
                  </div>
                </div>
              </motion.div>
            ))}
            {featured.length === 0 && (
              <div className="col-span-full py-10 text-center text-sm text-gray-500 border-2 border-dashed border-black rounded-2xl bg-[#f5f5f4]">
                Products will appear here once the backend is connected.
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="why" className="py-16">
        <div className="max-w-6xl mx-auto px-6 md:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">Why Sole Studio</p>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">Built for the way you move.</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { icon: <Truck className="w-5 h-5 text-primary" />, title: "Free shipping", desc: "On all orders over $100, with fast tracked delivery to your door." },
              { icon: <ShieldCheck className="w-5 h-5 text-emerald-600" />, title: "30-day returns", desc: "Try them on at home. If it's not a fit, send them back—no stress." },
              { icon: <Star className="w-5 h-5 text-amber-500" />, title: "Quality you feel", desc: "Premium materials and comfort-first design in every pair we make." },
            ].map((f, i) => (
              <div key={i} className="bg-white rounded-2xl border-2 border-black p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="w-10 h-10 rounded-xl bg-muted border-2 border-black flex items-center justify-center mb-4">{f.icon}</div>
                <h3 className="text-base font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 px-6 md:px-8">
        <div className="max-w-6xl mx-auto bg-primary rounded-2xl border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl font-black text-white tracking-tight mb-2">Find your pair.</h2>
            <p className="text-white/80 text-sm font-medium">Comfort, style, and performance—ready when you are.</p>
          </div>
          <Link to="/shop" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-900 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            Shop now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t-2 border-black bg-white py-8 px-6 md:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center border border-black/20"><Footprints className="w-4 h-4 text-white" /></div>
            <span className="text-sm font-bold text-gray-900">Sole Studio</span>
          </div>
          <p className="text-xs text-gray-400">© 2026 Sole Studio. Crafted for movement.</p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <Link to="/shop" className="hover:text-gray-900">Shop</Link>
            <Link to="/cart" className="hover:text-gray-900">Cart</Link>
            <Link to="/track" className="hover:text-gray-900">Track order</Link>
            <Link to="/my-orders" className="hover:text-gray-900">My orders</Link>
            <Link to="/app" className="hover:text-gray-900">Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
