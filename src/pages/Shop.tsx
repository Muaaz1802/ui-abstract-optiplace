import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { SlidersHorizontal, Star, Search, Loader2 } from "lucide-react";
import { formatCurrency, type ShoeCategory } from "@/data/catalog";
import { useQuickAdd } from "@/hooks/useQuickAdd";
import { useProducts } from "@/hooks/useShop";
import { StorefrontHeader } from "@/components/layout/StorefrontHeader";

const categories: Array<"all" | ShoeCategory> = ["all", "running", "lifestyle", "basketball", "training", "skate"];

export default function Shop() {
  const quickAdd = useQuickAdd();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("all");
  const [sort, setSort] = useState("featured");
  const { data: allProducts = [], isLoading, error } = useProducts();

  const products = useMemo(() => {
    let list = allProducts.filter((p) => {
      const q = query.toLowerCase();
      const matchesQuery = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.includes(q);
      const matchesCat = category === "all" || p.category === category;
      return matchesQuery && matchesCat;
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [allProducts, query, category, sort]);

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-gray-900">
      <StorefrontHeader />

      <main className="max-w-6xl mx-auto px-6 md:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2">The collection</p>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Shop all shoes</h1>
            <p className="text-sm text-gray-500 mt-2">{products.length} styles built for comfort and movement.</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search shoes or brands..." className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border-2 border-black rounded-xl shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:outline-none focus:ring-2 focus:ring-primary/20" />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button key={c} onClick={() => setCategory(c)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-2 border-black transition-all ${category === c ? "bg-primary text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "bg-white text-gray-600 hover:bg-gray-50"}`}>
                {c === "all" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-gray-400" />
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="px-3 py-2 text-sm bg-white border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:outline-none">
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
        </div>

        {isLoading && <div className="py-20 flex items-center justify-center text-gray-500"><Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading products...</div>}
        {error && <div className="py-10 text-center border-2 border-black rounded-2xl bg-white text-red-600 text-sm font-medium">Failed to load products. Make sure the backend is running.</div>}

        {!isLoading && !error && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all group">
                <Link to={`/shop/${p.id}`} className="block aspect-square bg-muted relative overflow-hidden">
                  <img src={p.images[0]} alt={p.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {p.tag && <span className="absolute top-3 left-3 px-2.5 py-1 bg-white border-2 border-black rounded-full text-[10px] font-bold uppercase">{p.tag}</span>}
                  {p.stock === 0 && <span className="absolute top-3 right-3 px-2.5 py-1 bg-gray-900 text-white border-2 border-black rounded-full text-[10px] font-bold uppercase">Sold out</span>}
                </Link>
                <div className="p-4">
                  <p className="text-[11px] text-gray-500 font-medium uppercase tracking-wide">{p.brand} · {p.category}</p>
                  <Link to={`/shop/${p.id}`} className="block mt-1 text-sm font-bold text-gray-900 hover:text-primary transition-colors">{p.name}</Link>
                  <div className="flex items-center gap-1 mt-2 text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-xs font-semibold text-gray-700">{p.rating}</span>
                    <span className="text-xs text-gray-400">({p.reviewCount})</span>
                  </div>
                  <div className="flex items-center justify-between mt-3 gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-black text-gray-900">{formatCurrency(p.price)}</span>
                      {p.compareAtPrice && <span className="text-xs text-gray-400 line-through">{formatCurrency(p.compareAtPrice)}</span>}
                    </div>
                    <button disabled={p.stock === 0} onClick={() => quickAdd(p)}
                      className="h-8 px-3 bg-primary text-white text-[11px] font-bold rounded-lg border-2 border-black hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      {p.stock === 0 ? "Unavailable" : "Quick add"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {!isLoading && !error && products.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-black rounded-2xl bg-white mt-6">
            <p className="text-sm font-semibold text-gray-900">No shoes match your filters.</p>
            <p className="text-xs text-gray-500 mt-1">Try a different search or category.</p>
          </div>
        )}
      </main>
    </div>
  );
}
