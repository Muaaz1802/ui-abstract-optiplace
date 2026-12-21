import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@/data/catalog";

/** Adds a product to the cart with a sensible default size/color and confirms with a toast. */
export function useQuickAdd() {
  const { addItem } = useCart();
  const { toast } = useToast();

  return (p: Product) => {
    if (p.stock <= 0) return;
    const size = p.sizes[Math.min(2, p.sizes.length - 1)] ?? 0;
    const color = p.colors[0] ?? "";
    addItem({ productId: p.id, name: p.name, brand: p.brand, price: p.price, image: p.images[0] ?? "", size, color, qty: 1 });
    toast({
      title: "Added to cart",
      description: `${p.name}${size ? ` (US ${size}${color ? `, ${color}` : ""})` : ""}. Pick another size on the product page.`,
    });
  };
}
