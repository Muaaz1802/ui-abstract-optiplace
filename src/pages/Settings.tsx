import { useState } from "react";
import { Save, Store, Bell, Truck, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const [storeName, setStoreName] = useState("Sole Studio");
  const [supportEmail, setSupportEmail] = useState("support@solestudio.com");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(100);
  const [notifications, setNotifications] = useState({
    newOrders: true,
    lowStock: true,
    returns: true,
    marketing: false,
  });

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Settings saved", description: "Your store settings were updated (demo)." });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b-2 border-black px-6 py-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Settings</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Manage your store details, shipping, and notifications.</p>
          </div>
          <button onClick={save} className="h-9 px-3 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 transition-all flex items-center gap-1.5 border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none">
            <Save size={13} /> Save Changes
          </button>
        </div>
      </div>

      <div className="p-6 max-w-[1100px] mx-auto space-y-5">
        <form onSubmit={save} className="space-y-5">
          <div className="bg-card rounded-xl border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="px-5 py-3.5 border-b-2 border-black flex items-center gap-2">
              <Store size={15} className="text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Store profile</h3>
            </div>
            <div className="p-5 grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-foreground mb-1.5 block">Store name</span>
                <input value={storeName} onChange={(e) => setStoreName(e.target.value)} className="w-full px-3 py-2.5 text-sm bg-background border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/20" />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-foreground mb-1.5 block">Support email</span>
                <input type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} className="w-full px-3 py-2.5 text-sm bg-background border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/20" />
              </label>
            </div>
          </div>

          <div className="bg-card rounded-xl border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="px-5 py-3.5 border-b-2 border-black flex items-center gap-2">
              <Truck size={15} className="text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Shipping & checkout</h3>
            </div>
            <div className="p-5 grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-foreground mb-1.5 block">Free shipping threshold (USD)</span>
                <input type="number" min={0} value={freeShippingThreshold} onChange={(e) => setFreeShippingThreshold(Number(e.target.value))} className="w-full px-3 py-2.5 text-sm bg-background border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-ring/20" />
                <p className="text-[11px] text-muted-foreground mt-1.5">Orders at or above this amount get free shipping.</p>
              </label>
              <div className="p-4 bg-muted/40 border-2 border-black rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs font-semibold text-foreground">Payments</span>
                </div>
                <p className="text-xs text-muted-foreground">Checkout is running in demo mode. Connect a payment provider to accept real orders.</p>
                <div className="mt-3 inline-flex px-2 py-1 text-[10px] font-semibold rounded-full border-2 border-black bg-amber-500/10 text-amber-700">Demo mode</div>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border-2 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <div className="px-5 py-3.5 border-b-2 border-black flex items-center gap-2">
              <Bell size={15} className="text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
            </div>
            <div className="p-5 space-y-4">
              {[
                { key: "newOrders" as const, label: "New order alerts", desc: "Get notified when a customer places an order." },
                { key: "lowStock" as const, label: "Low stock alerts", desc: "Get notified when a product is running low." },
                { key: "returns" as const, label: "Return requests", desc: "Get notified when a return is requested." },
                { key: "marketing" as const, label: "Marketing tips", desc: "Occasional tips to grow your store." },
              ].map((n) => (
                <label key={n.key} className="flex items-center justify-between gap-4 py-1 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-foreground">{n.label}</p>
                    <p className="text-[11px] text-muted-foreground">{n.desc}</p>
                  </div>
                  <button type="button" role="switch" aria-checked={notifications[n.key]} onClick={() => setNotifications((p) => ({ ...p, [n.key]: !p[n.key] }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full border-2 border-black transition-colors ${notifications[n.key] ? "bg-primary" : "bg-muted"}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white border border-black transition-transform ${notifications[n.key] ? "translate-x-5" : "translate-x-1"}`} />
                  </button>
                </label>
              ))}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
