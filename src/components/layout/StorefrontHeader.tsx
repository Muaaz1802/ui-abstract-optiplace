import { Link, NavLink, useNavigate } from "react-router-dom";
import { Footprints, LogOut, ShoppingBag } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium transition-colors ${isActive ? "text-gray-900 font-semibold" : "text-gray-500 hover:text-gray-900"}`;

/** Links shared by every storefront nav (also used by the landing page's animated header). */
export function StorefrontNavLinks({ extra }: { extra?: React.ReactNode }) {
  const { user } = useAuth();
  const isStaff = user?.role === "admin" || user?.role === "staff";
  return (
    <>
      <NavLink to="/shop" className={linkClass}>Shop</NavLink>
      {extra}
      <NavLink to="/track" className={linkClass}>Track order</NavLink>
      {user && <NavLink to="/my-orders" className={linkClass}>My orders</NavLink>}
      {isStaff && <NavLink to="/app" className={linkClass}>Admin</NavLink>}
    </>
  );
}

/** Cart button plus sign-in / sign-out controls. */
export function StorefrontNavActions() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-2 shrink-0">
      {user ? (
        <div className="hidden sm:flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-700 max-w-[140px] truncate" title={user.email}>{user.name}</span>
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-900"
            title="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign out
          </button>
        </div>
      ) : (
        <Link to="/signin" className="hidden sm:inline-flex text-xs font-semibold text-gray-500 hover:text-gray-900">Sign in</Link>
      )}
      <Link
        to="/cart"
        className="relative inline-flex items-center gap-2 px-3 py-2 bg-white text-gray-700 border-2 border-black rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
      >
        <ShoppingBag className="w-4 h-4" /> Cart
        {count > 0 && (
          <span className="min-w-[18px] h-[18px] px-1 bg-primary text-white text-[10px] rounded-full flex items-center justify-center">
            {count}
          </span>
        )}
      </Link>
    </div>
  );
}

export function StorefrontLogo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 shrink-0">
      <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center border border-black/20">
        <Footprints className="w-4 h-4 text-white" />
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-bold text-gray-900 tracking-tight leading-none">Sole Studio</span>
        <span className="text-[11px] text-gray-400 leading-none mt-0.5">premium footwear</span>
      </div>
    </Link>
  );
}

export function StorefrontHeader() {
  return (
    <div className="sticky top-0 z-50 pt-4 pb-3 px-4 md:px-8 bg-[#f5f5f4]/90 backdrop-blur-sm">
      <nav className="max-w-6xl mx-auto bg-white rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] py-3 px-5 md:px-8 flex items-center justify-between gap-4">
        <StorefrontLogo />
        <div className="hidden md:flex items-center gap-5">
          <StorefrontNavLinks />
        </div>
        <StorefrontNavActions />
      </nav>
    </div>
  );
}
