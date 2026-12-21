import { useEffect, useState } from "react";
import { Loader2, Plus, Save } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateProduct, useUpdateProduct } from "@/hooks/useShop";
import { useToast } from "@/hooks/use-toast";
import type { Product, ShoeCategory, ShoeGender } from "@/data/catalog";

const categories: ShoeCategory[] = ["running", "lifestyle", "basketball", "training", "skate"];
const tags = ["", "New", "Bestseller", "Limited", "Sale"];
const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80&auto=format&fit=crop";

const emptyForm = {
  name: "",
  brand: "",
  category: "running" as ShoeCategory,
  gender: "unisex" as ShoeGender,
  price: "",
  compareAtPrice: "",
  stock: "0",
  sizes: "7,7.5,8,8.5,9,9.5,10,10.5,11,12",
  colors: "Cloud White,Jet Black",
  images: DEFAULT_IMAGE,
  description: "",
  tag: "",
  featured: false,
  isActive: true,
};

const parseNumber = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const parseList = (value: string) =>
  value
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

const formFromProduct = (p: Product): typeof emptyForm => ({
  name: p.name,
  brand: p.brand,
  category: p.category,
  gender: p.gender,
  price: String(p.price),
  compareAtPrice: p.compareAtPrice != null ? String(p.compareAtPrice) : "",
  stock: String(p.stock),
  sizes: p.sizes.join(", "),
  colors: p.colors.join(", "),
  images: p.images.join(", "),
  description: p.description,
  tag: p.tag ?? "",
  featured: !!p.featured,
  isActive: p.isActive !== false,
});

/** Create a product, or edit `product` when one is given. */
export function ProductFormDialog({
  open,
  onOpenChange,
  product,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
}) {
  const [form, setForm] = useState(emptyForm);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const isEdit = !!product;
  const isPending = createProduct.isPending || updateProduct.isPending;
  const { toast } = useToast();

  useEffect(() => {
    if (open) setForm(product ? formFromProduct(product) : emptyForm);
  }, [open, product]);

  const set = <K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const sizes = parseList(form.sizes).map(Number).filter(Number.isFinite);
    if (sizes.length === 0) {
      toast({ title: "Add at least one size", description: "Enter sizes separated by commas, e.g. 8, 8.5, 9.", variant: "destructive" as any });
      return;
    }

    const payload = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.category,
      gender: form.gender,
      price: parseNumber(form.price),
      compare_at_price: form.compareAtPrice.trim() ? parseNumber(form.compareAtPrice) : null,
      stock: Math.max(0, Math.floor(parseNumber(form.stock))),
      sizes,
      colors: parseList(form.colors),
      images: parseList(form.images).length > 0 ? parseList(form.images) : [DEFAULT_IMAGE],
      description: form.description.trim(),
      tag: form.tag || null,
      featured: form.featured,
      is_active: form.isActive,
    };

    try {
      if (product) {
        await updateProduct.mutateAsync({ id: product.id, data: payload });
        toast({ title: "Product updated", description: `${payload.name} was saved.` });
      } else {
        await createProduct.mutateAsync(payload);
        toast({ title: "Product added", description: `${payload.name} is now in the catalog.` });
      }
      setForm(emptyForm);
      onOpenChange(false);
    } catch (error: any) {
      toast({
        title: isEdit ? "Could not save product" : "Could not add product",
        description: error?.message || "The backend rejected this product.",
        variant: "destructive" as any,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-2 border-black rounded-2xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-0">
        <DialogHeader className="px-6 py-5 border-b-2 border-black">
          <DialogTitle className="text-lg font-semibold text-foreground">{isEdit ? `Edit ${product?.name}` : "Add a product"}</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {isEdit ? "Changes go live in the storefront as soon as you save." : "Creates a new shoe in the catalog. Admin/staff access required."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-foreground mb-1.5 block">Product name *</span>
              <Input required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Air Stride Runner" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-foreground mb-1.5 block">Brand *</span>
              <Input required value={form.brand} onChange={(e) => set("brand", e.target.value)} placeholder="Stride" />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-foreground mb-1.5 block">Category *</span>
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value as ShoeCategory)}
                className="w-full h-10 px-3 text-sm bg-background border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/20"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>{category.charAt(0).toUpperCase() + category.slice(1)}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-foreground mb-1.5 block">Gender</span>
              <select
                value={form.gender}
                onChange={(e) => set("gender", e.target.value as ShoeGender)}
                className="w-full h-10 px-3 text-sm bg-background border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/20"
              >
                <option value="unisex">Unisex</option>
                <option value="men">Men</option>
                <option value="women">Women</option>
              </select>
            </label>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-foreground mb-1.5 block">Price (USD) *</span>
              <Input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="129" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-foreground mb-1.5 block">Compare-at price</span>
              <Input type="number" min="0" step="0.01" value={form.compareAtPrice} onChange={(e) => set("compareAtPrice", e.target.value)} placeholder="159" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-foreground mb-1.5 block">Stock *</span>
              <Input required type="number" min="0" value={form.stock} onChange={(e) => set("stock", e.target.value)} placeholder="42" />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-foreground mb-1.5 block">Sizes (comma-separated) *</span>
              <Input required value={form.sizes} onChange={(e) => set("sizes", e.target.value)} placeholder="7, 7.5, 8, 9" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-foreground mb-1.5 block">Colors (comma-separated)</span>
              <Input value={form.colors} onChange={(e) => set("colors", e.target.value)} placeholder="Cloud White, Jet Black" />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-foreground mb-1.5 block">Image URLs (comma-separated)</span>
            <Input value={form.images} onChange={(e) => set("images", e.target.value)} placeholder="https://..." />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-foreground mb-1.5 block">Description</span>
            <Textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What makes this shoe special?" />
          </label>

          <div className="grid sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-foreground mb-1.5 block">Tag</span>
              <select
                value={form.tag}
                onChange={(e) => set("tag", e.target.value)}
                className="w-full h-10 px-3 text-sm bg-background border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/20"
              >
                {tags.map((tag) => (
                  <option key={tag || "none"} value={tag}>{tag || "None"}</option>
                ))}
              </select>
            </label>
            <label className="flex items-end gap-2 pb-2 cursor-pointer">
              <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="w-4 h-4 accent-primary" />
              <span className="text-xs font-semibold text-foreground">Featured on homepage</span>
            </label>
            <label className="flex items-end gap-2 pb-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="w-4 h-4 accent-primary" />
              <span className="text-xs font-semibold text-foreground">Active in storefront</span>
            </label>
          </div>

          <DialogFooter className="pt-2 gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-9 px-4 bg-background text-foreground rounded-lg text-xs font-medium border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="h-9 px-4 bg-primary text-primary-foreground rounded-lg text-xs font-medium border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all flex items-center gap-1.5 disabled:opacity-70"
            >
              {isPending ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...</>
              ) : isEdit ? (
                <><Save className="w-3.5 h-3.5" /> Save changes</>
              ) : (
                <><Plus className="w-3.5 h-3.5" /> Add product</>
              )}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
