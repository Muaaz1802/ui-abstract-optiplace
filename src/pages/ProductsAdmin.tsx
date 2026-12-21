import { useMemo, useState } from "react";
import { Search, Plus, Star, Package, Loader2, Pencil, EyeOff, Eye } from "lucide-react";
import { formatCurrency, getStockStatus, type Product, type ShoeCategory } from "@/data/catalog";
import { useDeleteProduct, useProducts, useUpdateProduct } from "@/hooks/useShop";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { ProductFormDialog } from "@/components/admin/ProductFormDialog";

export default function ProductsAdmin() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | ShoeCategory>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const { data: allProducts = [], isLoading, error } = useProducts({ includeInactive: true });
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const { user } = useAuth();
  const { toast } = useToast();
  const canEdit = user?.role === "admin" || user?.role === "staff";
  const isAdmin = user?.role === "admin";

  const openAdd = () => { setEditing(null); setDialogOpen(true); };
  const openEdit = (p: Product) => { setEditing(p); setDialogOpen(true); };

  const toggleActive = async (p: Product) => {
    const deactivating = p.isActive !== false;
    if (deactivating && !window.confirm(`Hide "${p.name}" from the storefront? You can reactivate it later.`)) return;
    try {
      if (deactivating) await deleteProduct.mutateAsync(p.id);
      else await updateProduct.mutateAsync({ id: p.id, data: { isActive: true } });
      toast({ title: deactivating ? "Product deactivated" : "Product reactivated", description: p.name });
    } catch (err: any) {
      toast({ title: "Update failed", description: err?.message || "Could not update product.", variant: "destructive" as any });
    }
  };

  const products = useMemo(() => {
    return allProducts.filter((p) => {
      const q = query.toLowerCase();
      const matchesQuery = !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);
      const matchesCat = category === "all" || p.category === category;
      return matchesQuery && matchesCat;
    });
  }, [allProducts, query, category]);

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col bg-background">
      <div className="bg-card border-b-2 border-black px-6 py-5 shrink-0">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Products</h1>
            <p className="text-xs text-muted-foreground mt-0.5">{products.length} products in catalog{allProducts.some((p) => p.isActive === false) ? ` · ${allProducts.filter((p) => p.isActive === false).length} hidden` : ""}</p>
          </div>
          {canEdit && (
            <button
              onClick={openAdd}
              className="h-9 px-3 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 transition-all flex items-center gap-1.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none"
            >
              <Plus className="w-3.5 h-3.5" /> Add product
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 max-w-[1600px] mx-auto w-full space-y-4">
        {error && <div className="p-4 bg-red-50 border-2 border-black rounded-xl text-sm text-red-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Failed to load products. Make sure the backend is running.</div>}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products..." className="w-full pl-8 pr-4 py-2 text-sm bg-background border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] focus:outline-none focus:ring-2 focus:ring-ring/20" />
          </div>
          <div className="flex flex-wrap gap-2">
            {(["all", "running", "lifestyle", "basketball", "training", "skate"] as const).map((c) => (
              <button key={c} onClick={() => setCategory(c)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-2 border-black transition-all ${category === c ? "bg-primary text-primary-foreground shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" : "bg-card text-muted-foreground hover:bg-muted"}`}>
                {c === "all" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-xl border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b-2 border-black">
                <tr className="text-[11px] uppercase text-muted-foreground font-medium tracking-wider text-left">
                  <th className="pl-5 py-3">Product</th>
                  <th className="py-3">Category</th>
                  <th className="py-3 text-right">Price</th>
                  <th className="py-3 text-center">Stock</th>
                  <th className="py-3 text-center">Rating</th>
                  <th className="py-3 text-center">Status</th>
                  {canEdit && <th className="py-3 pr-5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr><td colSpan={canEdit ? 7 : 6} className="py-16 text-center text-sm text-muted-foreground"><span className="inline-flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading products...</span></td></tr>
                )}
                {!isLoading && products.map((p) => {
                  const stock = getStockStatus(p.stock);
                  return (
                    <tr key={p.id} className={`border-b border-black/10 last:border-b-0 hover:bg-muted/20 transition-colors ${p.isActive === false ? "opacity-60" : ""}`}>
                      <td className="pl-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg border-2 border-black overflow-hidden bg-muted shrink-0">
                            <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{p.name}</p>
                            <p className="text-[11px] text-muted-foreground">{p.brand} · {p.gender}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 text-muted-foreground capitalize">{p.category}</td>
                      <td className="py-3.5 text-right font-semibold text-foreground">{formatCurrency(p.price)}</td>
                      <td className="py-3.5 text-center text-muted-foreground">{p.stock}</td>
                      <td className="py-3.5 text-center">
                        <span className="inline-flex items-center gap-1 text-foreground"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {p.rating}</span>
                      </td>
                      <td className="py-3.5 text-center">
                        {p.isActive === false ? (
                          <span className="inline-flex px-2 py-0.5 text-[11px] font-medium rounded-full border-2 bg-muted text-muted-foreground border-black/20">Hidden</span>
                        ) : (
                        <span className={`inline-flex px-2 py-0.5 text-[11px] font-medium rounded-full border-2 ${stock === "out" ? "bg-destructive/10 text-destructive border-destructive/30" : stock === "low" ? "bg-amber-500/10 text-amber-700 border-amber-600/30" : "bg-emerald-500/10 text-emerald-600 border-emerald-600/30"}`}>
                          {stock === "out" ? "Out of stock" : stock === "low" ? "Low stock" : "In stock"}
                        </span>
                        )}
                      </td>
                      {canEdit && (
                        <td className="py-3.5 pr-5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button onClick={() => openEdit(p)} title="Edit" className="h-7 w-7 inline-flex items-center justify-center rounded-md border-2 border-black bg-background hover:bg-muted">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {(isAdmin || p.isActive === false) && (
                              <button
                                onClick={() => toggleActive(p)}
                                title={p.isActive === false ? "Reactivate" : "Deactivate"}
                                className="h-7 w-7 inline-flex items-center justify-center rounded-md border-2 border-black bg-background hover:bg-muted"
                              >
                                {p.isActive === false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-destructive" />}
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
                {!isLoading && !error && products.length === 0 && (
                  <tr>
                    <td colSpan={canEdit ? 7 : 6} className="py-16 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Package className="w-8 h-8" />
                        <p className="text-sm font-medium text-foreground">No products found</p>
                        <p className="text-xs">Try adjusting your search or filters.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">Admin and staff can add and edit products; only admins can deactivate them. Hidden products stay on past orders but disappear from the storefront.</p>
      </div>
      {canEdit && <ProductFormDialog open={dialogOpen} onOpenChange={setDialogOpen} product={editing} />}
    </div>
  );
}
