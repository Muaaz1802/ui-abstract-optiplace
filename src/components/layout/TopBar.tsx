import { Bell, User, Sun, Moon, ShoppingBag, LogOut } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/hooks/useShop";

export function TopBar() {
  const { theme, toggle } = useTheme();
  const { count } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { data: orders = [] } = useOrders();
  const newOrders = orders.filter((o) => o.status === "placed").length;

  return (
    <header className="sticky top-0 z-30 h-14 flex items-center justify-between border-b-2 border-black bg-card/90 backdrop-blur-sm pl-16 pr-5 lg:pl-5 shrink-0">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-foreground">Store admin</span>
        <span className="text-xs text-muted-foreground hidden sm:inline">Manage products, orders & performance</span>
      </div>

      <div className="flex items-center gap-1.5">
        {user && (
          <div className="hidden sm:flex items-center gap-2 mr-2 px-2.5 py-1 bg-muted/50 border border-black/10 rounded-lg">
            <span className="text-[11px] font-medium text-foreground">{user.name}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold uppercase">{user.role}</span>
          </div>
        )}
        <Link to="/cart" className="relative h-8 w-8 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground transition-colors border-[0.5px] border-black" title="Cart">
          <ShoppingBag className="h-4 w-4" />
          {count > 0 && <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-primary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center border border-black">{count}</span>}
        </Link>

        <Link
          to="/app/orders"
          title={newOrders ? `${newOrders} new order${newOrders === 1 ? "" : "s"} to process` : "No new orders"}
          className="relative h-8 w-8 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground transition-colors border-[0.5px] border-black"
        >
          <Bell className="h-4 w-4" />
          {newOrders > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-destructive text-destructive-foreground text-[9px] font-bold rounded-full flex items-center justify-center border border-black">{newOrders}</span>
          )}
        </Link>

        <button
          onClick={toggle}
          className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground transition-colors border-[0.5px] border-black"
          title={theme === "dark" ? "Switch to Light" : "Switch to Dark"}
        >
          <AnimatePresence mode="wait">
            {theme === "dark" ? (
              <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <Sun className="h-4 w-4" />
              </motion.div>
            ) : (
              <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <Moon className="h-4 w-4" />
              </motion.div>
            )}
          </AnimatePresence>
        </button>

        {user ? (
          <button onClick={() => { logout(); navigate("/signin"); }} className="h-8 px-2.5 flex items-center justify-center gap-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors border-[0.5px] border-black text-xs font-medium" title="Sign out">
            <LogOut className="h-3.5 w-3.5" /><span className="hidden sm:inline">Sign out</span>
          </button>
        ) : (
          <Link to="/signin" className="h-8 px-2.5 flex items-center justify-center gap-1.5 bg-primary rounded-lg text-primary-foreground border-[0.5px] border-black text-xs font-medium">
            <User className="h-3.5 w-3.5" /><span className="hidden sm:inline">Sign in</span>
          </Link>
        )}
      </div>
    </header>
  );
}
