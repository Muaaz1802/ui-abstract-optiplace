export type ShoeCategory = "running" | "lifestyle" | "basketball" | "training" | "skate";
export type ShoeGender = "men" | "women" | "unisex";

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ShoeCategory;
  gender: ShoeGender;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  sizes: number[];
  colors: string[];
  images: string[];
  description: string;
  tag?: "New" | "Bestseller" | "Limited" | "Sale";
  featured?: boolean;
  isActive?: boolean;
}

export interface CartItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  size: number;
  color: string;
  qty: number;
}

export type OrderStatus = "placed" | "processing" | "shipped" | "delivered" | "cancelled" | "returned";

export interface Order {
  id: string; // order_number for display
  numericId?: number;
  customer: string;
  email: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
  channel: "web" | "store" | "app";
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  lowStockCount: number;
  totalProducts: number;
  conversionRate: number;
}

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);

export const getStockStatus = (stock: number) =>
  stock <= 0 ? "out" : stock < 12 ? "low" : "in";

export const getDiscountPercent = (price: number, compareAtPrice?: number) => {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
};

export const mockProducts: Product[] = [
  {
    id: "shoe-001",
    name: "Air Stride Runner",
    brand: "Stride",
    category: "running",
    gender: "unisex",
    price: 129,
    compareAtPrice: 159,
    rating: 4.8,
    reviewCount: 284,
    stock: 42,
    sizes: [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    colors: ["Cloud White", "Jet Black", "Volt"],
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1200&q=80&auto=format&fit=crop",
    ],
    description: "A responsive daily runner built with breathable mesh, cushioned foam, and a grippy outsole for road miles.",
    tag: "Bestseller",
    featured: true,
  },
  {
    id: "shoe-002",
    name: "Court Classic Low",
    brand: "Northwalk",
    category: "lifestyle",
    gender: "men",
    price: 98,
    rating: 4.6,
    reviewCount: 193,
    stock: 8,
    sizes: [7, 8, 8.5, 9, 9.5, 10, 11, 12],
    colors: ["White/Navy", "All Black"],
    images: [
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=1200&q=80&auto=format&fit=crop",
    ],
    description: "Clean court-inspired silhouette with premium leather feel and all-day comfort for everyday wear.",
    tag: "New",
    featured: true,
  },
  {
    id: "shoe-003",
    name: "Elevate Pro 23",
    brand: "Apex",
    category: "basketball",
    gender: "men",
    price: 149,
    rating: 4.7,
    reviewCount: 156,
    stock: 25,
    sizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13],
    colors: ["Crimson/Black", "Ice Blue"],
    images: [
      "https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=1200&q=80&auto=format&fit=crop",
    ],
    description: "Locked-in support and responsive cushioning designed for explosive cuts and confident landings.",
    tag: "Limited",
    featured: true,
  },
  {
    id: "shoe-004",
    name: "Cloudform Knit",
    brand: "Stride",
    category: "lifestyle",
    gender: "women",
    price: 110,
    compareAtPrice: 130,
    rating: 4.9,
    reviewCount: 341,
    stock: 54,
    sizes: [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9],
    colors: ["Blush", "Oatmeal", "Slate"],
    images: [
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1512374382149-233c42b6a83b?w=1200&q=80&auto=format&fit=crop",
    ],
    description: "A soft knit upper with pillow-like cushioning that moves with you from commute to weekend.",
    tag: "Sale",
    featured: true,
  },
  {
    id: "shoe-005",
    name: "Trailforge GTX",
    brand: "Summit",
    category: "running",
    gender: "unisex",
    price: 165,
    rating: 4.5,
    reviewCount: 87,
    stock: 16,
    sizes: [7, 8, 9, 9.5, 10, 10.5, 11, 12],
    colors: ["Olive/Black", "Sand"],
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1200&q=80&auto=format&fit=crop",
    ],
    description: "Trail-ready traction and weather-resistant protection for runs that leave the pavement behind.",
    tag: "New",
    featured: false,
  },
  {
    id: "shoe-006",
    name: "Studio Flex",
    brand: "Forma",
    category: "training",
    gender: "women",
    price: 89,
    rating: 4.4,
    reviewCount: 112,
    stock: 33,
    sizes: [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10],
    colors: ["Lilac", "Black/White"],
    images: [
      "https://images.unsplash.com/photo-1512374382149-233c42b6a83b?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1200&q=80&auto=format&fit=crop",
    ],
    description: "Stable, flexible, and lightweight for gym sessions, HIIT, and studio workouts.",
    featured: false,
  },
  {
    id: "shoe-007",
    name: "Boardwalk Vulc",
    brand: "Northwalk",
    category: "skate",
    gender: "unisex",
    price: 75,
    rating: 4.3,
    reviewCount: 64,
    stock: 5,
    sizes: [7, 8, 8.5, 9, 9.5, 10, 11],
    colors: ["Black/Gum", "Navy/White"],
    images: [
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=1200&q=80&auto=format&fit=crop",
    ],
    description: "A durable vulcanized skate shoe with board feel and reinforced high-wear zones.",
    featured: false,
  },
  {
    id: "shoe-008",
    name: "Velocity Zoom",
    brand: "Apex",
    category: "running",
    gender: "men",
    price: 140,
    compareAtPrice: 160,
    rating: 4.7,
    reviewCount: 209,
    stock: 0,
    sizes: [8, 8.5, 9, 9.5, 10, 10.5, 11, 12],
    colors: ["Electric Lime", "Core Black"],
    images: [
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=1200&q=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80&auto=format&fit=crop",
    ],
    description: "Lightweight speed trainer with a propulsive plate feel for tempo days and race prep.",
    tag: "Sale",
    featured: false,
  },
];

export const mockOrders: Order[] = [
  { id: "ORD-1048", customer: "Jordan Lee", email: "jordan@example.com", items: [{ productId: "shoe-001", name: "Air Stride Runner", brand: "Stride", price: 129, image: mockProducts[0].images[0], size: 10, color: "Cloud White", qty: 1 }], total: 129, status: "placed", createdAt: "2026-12-20", channel: "web" },
  { id: "ORD-1047", customer: "Mia Chen", email: "mia@example.com", items: [{ productId: "shoe-004", name: "Cloudform Knit", brand: "Stride", price: 110, image: mockProducts[3].images[0], size: 7, color: "Blush", qty: 1 }, { productId: "shoe-006", name: "Studio Flex", brand: "Forma", price: 89, image: mockProducts[5].images[0], size: 7, color: "Lilac", qty: 1 }], total: 199, status: "processing", createdAt: "2026-12-19", channel: "app" },
  { id: "ORD-1046", customer: "Noah Patel", email: "noah@example.com", items: [{ productId: "shoe-003", name: "Elevate Pro 23", brand: "Apex", price: 149, image: mockProducts[2].images[0], size: 11, color: "Crimson/Black", qty: 1 }], total: 149, status: "shipped", createdAt: "2026-12-18", channel: "web" },
  { id: "ORD-1045", customer: "Ava Brooks", email: "ava@example.com", items: [{ productId: "shoe-002", name: "Court Classic Low", brand: "Northwalk", price: 98, image: mockProducts[1].images[0], size: 8, color: "White/Navy", qty: 2 }], total: 196, status: "delivered", createdAt: "2026-12-16", channel: "store" },
  { id: "ORD-1044", customer: "Lucas Gray", email: "lucas@example.com", items: [{ productId: "shoe-005", name: "Trailforge GTX", brand: "Summit", price: 165, image: mockProducts[4].images[0], size: 10, color: "Olive/Black", qty: 1 }], total: 165, status: "cancelled", createdAt: "2026-12-15", channel: "web" },
  { id: "ORD-1043", customer: "Sofia Rivera", email: "sofia@example.com", items: [{ productId: "shoe-007", name: "Boardwalk Vulc", brand: "Northwalk", price: 75, image: mockProducts[6].images[0], size: 9, color: "Black/Gum", qty: 1 }], total: 75, status: "returned", createdAt: "2026-12-14", channel: "web" },
];

export const mockDashboardStats: DashboardStats = {
  totalRevenue: mockOrders.filter(o => !["cancelled", "returned"].includes(o.status)).reduce((s, o) => s + o.total, 0),
  totalOrders: mockOrders.length,
  avgOrderValue: Math.round(mockOrders.reduce((s, o) => s + o.total, 0) / mockOrders.length),
  lowStockCount: mockProducts.filter(p => p.stock > 0 && p.stock < 12).length,
  totalProducts: mockProducts.length,
  conversionRate: 3.4,
};
