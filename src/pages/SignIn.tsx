import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Footprints, Mail, Lock, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export default function SignIn() {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("admin@solestudio.com");
  const [password, setPassword] = useState("admin123");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const { login, register } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (mode === "register") {
        await register(name, email, password);
        toast({ title: "Account created", description: "You're signed in. Your orders will appear in My orders." });
        navigate(from ?? "/my-orders");
        return;
      }
      const user = await login(email, password);
      toast({ title: "Signed in", description: `Welcome back, ${user.name}.` });
      if (from) navigate(from);
      else if (user.role === "admin" || user.role === "staff") navigate("/app");
      else navigate("/my-orders");
    } catch (err: any) {
      toast({
        title: mode === "register" ? "Sign up failed" : "Sign in failed",
        description: err?.message || "Please check your details and try again.",
        variant: "destructive" as any,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = () => {
    setMode((current) => (current === "signin" ? "register" : "signin"));
    setName("");
    setEmail(mode === "signin" ? "" : "admin@solestudio.com");
    setPassword(mode === "signin" ? "" : "admin123");
  };

  return (
    <div
      className="min-h-screen bg-[#f5f5f4] text-gray-900 flex items-center justify-center p-4"
      style={{
        backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
      }}
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-primary border-2 border-black rounded-xl flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <Footprints className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-none">Sole Studio</h2>
              <p className="text-primary text-[11px] font-bold tracking-[0.2em] uppercase mt-1">Premium footwear</p>
            </div>
          </Link>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-sm text-gray-500">
            {mode === "signin" ? "Sign in to manage your store and orders." : "Make an account to track your orders in one place."}
          </p>
        </div>

        <div className="bg-white border-2 border-black rounded-2xl p-8 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "register" && (
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">Full name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full px-4 py-3 bg-[#f5f5f4] border-2 border-black rounded-xl text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  required
                  minLength={2}
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full pl-10 pr-4 py-3 bg-[#f5f5f4] border-2 border-black rounded-xl text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20" required />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full pl-10 pr-11 py-3 bg-[#f5f5f4] border-2 border-black rounded-xl text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20" required />
              </div>
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-[11px] text-gray-500 hover:text-gray-800 font-medium">{showPassword ? "Hide password" : "Show password"}</button>
            </div>

            <button type="submit" disabled={isLoading} className={`w-full px-6 py-3.5 bg-gray-900 text-white border-2 border-black rounded-xl flex items-center justify-center gap-2 text-sm font-bold hover:bg-gray-800 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${isLoading ? "opacity-70 cursor-wait" : ""}`}>
              {isLoading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> {mode === "signin" ? "Signing in..." : "Creating account..."}</>
              ) : (
                <>{mode === "signin" ? "Sign in" : "Create account"} <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </form>

          {mode === "signin" ? (
            <div className="mt-5 p-3 bg-muted/50 border border-black/10 rounded-lg">
              <p className="text-[11px] font-semibold text-gray-700 mb-1">Demo accounts</p>
              <p className="text-[11px] text-gray-500">Admin: <span className="font-mono">admin@solestudio.com</span> / <span className="font-mono">admin123</span></p>
              <p className="text-[11px] text-gray-500">Staff: <span className="font-mono">staff@solestudio.com</span> / <span className="font-mono">staff123</span></p>
              <p className="text-[11px] text-gray-500">Customer: <span className="font-mono">customer@solestudio.com</span> / <span className="font-mono">customer123</span></p>
            </div>
          ) : (
            <p className="mt-5 text-center text-xs text-gray-500">
              New accounts are created as customers with access to <span className="font-semibold text-gray-700">My orders</span>.
            </p>
          )}
        </div>

        <button onClick={switchMode} className="w-full mt-4 text-center text-xs font-semibold text-primary hover:underline">
          {mode === "signin" ? "New here? Create a customer account" : "Already have an account? Sign in"}
        </button>

        <p className="mt-4 text-center text-xs text-gray-500">
          <Link to="/shop" className="text-primary font-semibold hover:underline">Continue shopping</Link>
          <span className="mx-2 text-gray-300">·</span>
          <Link to="/" className="hover:text-gray-900">Back to home</Link>
        </p>
      </div>
    </div>
  );
}
