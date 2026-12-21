import { useState } from "react";
import { GripVertical, Package, Truck, CheckCircle2, XCircle, RotateCcw, Clock, Loader2 } from "lucide-react";
import { formatCurrency, type Order, type OrderStatus } from "@/data/catalog";
import { useOrders, useUpdateOrderStatus } from "@/hooks/useShop";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { formatOrderDate } from "@/components/orders/OrderStatus";

const stages: OrderStatus[] = ["placed", "processing", "shipped", "delivered", "cancelled", "returned"];
const stageConfig: Record<OrderStatus, { title: string; color: string; icon: React.ReactNode }> = {
  placed: { title: "Placed", color: "text-sky-600", icon: <Clock size={14} /> },
  processing: { title: "Processing", color: "text-amber-600", icon: <Package size={14} /> },
  shipped: { title: "Shipped", color: "text-blue-600", icon: <Truck size={14} /> },
  delivered: { title: "Delivered", color: "text-emerald-600", icon: <CheckCircle2 size={14} /> },
  cancelled: { title: "Cancelled", color: "text-destructive", icon: <XCircle size={14} /> },
  returned: { title: "Returned", color: "text-muted-foreground", icon: <RotateCcw size={14} /> },
};

export default function OrdersAdmin() {
  const { data: orders = [], isLoading, error } = useOrders();
  const updateStatus = useUpdateOrderStatus();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const canManage = user?.role === "admin" || user?.role === "staff";

  const byStage = (stage: OrderStatus) => orders.filter((o) => o.status === stage);
  const stageTotal = (stage: OrderStatus) => byStage(stage).reduce((s, o) => s + o.total, 0);

  const handleDrop = async (stage: OrderStatus, droppedId?: string) => {
    const id = droppedId || draggedId;
    if (!id) return;
    const order = orders.find((o) => o.id === id);
    setDraggedId(null);
    if (!order || order.status === stage) return;
    if (!canManage) {
      toast({ title: "Permission denied", description: "Only admin/staff can update order status.", variant: "destructive" as any });
      return;
    }
    try {
      await updateStatus.mutateAsync({ id: order.id, status: stage, numericId: order.numericId });
    } catch (err: any) {
      toast({ title: "Update failed", description: err?.message || "Could not update order status.", variant: "destructive" as any });
    }
  };

  // Always render every stage so orders can be dragged into an empty "Cancelled"/"Returned" column.
  const visibleStages = stages;

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col bg-background">
      <div className="bg-card border-b-2 border-black px-6 py-5 shrink-0">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Orders</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Track and update fulfillment status {canManage ? "(drag cards to change status)" : "(sign in as admin/staff to manage)"}</p>
          </div>
          <span className="text-xs font-medium text-primary flex items-center gap-2 px-3 py-1.5 bg-background border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
            {orders.length} orders
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 max-w-[1600px] mx-auto w-full">
        {error && <div className="mb-4 p-4 bg-red-50 border-2 border-black rounded-xl text-sm text-red-700 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Failed to load orders. Make sure the backend is running and you are signed in.</div>}
        {isLoading && <div className="py-16 flex items-center justify-center text-sm text-muted-foreground"><Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading orders...</div>}
        {!isLoading && (
          <div className="flex gap-4 overflow-x-auto pb-6 snap-x">
            {visibleStages.map((stage) => (
              <div key={stage} className="min-w-[290px] w-full max-w-[340px] shrink-0 flex flex-col gap-3" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); handleDrop(stage, e.dataTransfer.getData("text/plain")); }}>
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={stageConfig[stage].color}>{stageConfig[stage].icon}</span>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{stageConfig[stage].title}</h3>
                      <p className="text-[11px] text-muted-foreground">{byStage(stage).length} orders</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded-md border-2 border-black">
                    {formatCurrency(stageTotal(stage))}
                  </span>
                </div>

                <div className="flex-1 bg-muted/30 border-2 border-black rounded-xl p-3 space-y-3 min-h-[480px] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  {byStage(stage).map((order) => (
                    <div key={order.id} draggable={canManage} onDragStart={(e) => { e.dataTransfer.setData("text/plain", order.id); e.dataTransfer.effectAllowed = "move"; setDraggedId(order.id); }}
                      onDragEnd={() => setDraggedId(null)}
                      className={`bg-card border-2 border-black rounded-xl p-4 group transition-all ${canManage ? "cursor-grab active:cursor-grabbing hover:translate-x-[1px] hover:translate-y-[1px]" : ""}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{order.id}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{order.customer}</p>
                        </div>
                        {canManage && <GripVertical className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground" />}
                      </div>
                      <p className="text-[11px] text-muted-foreground mb-3">{order.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium border-2 border-black bg-muted text-muted-foreground uppercase">{order.channel}</span>
                        <span className="text-sm font-bold text-foreground">{formatCurrency(order.total)}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-2">{formatOrderDate(order.createdAt)}{order.email ? ` · ${order.email}` : ""}</p>
                    </div>
                  ))}
                  {byStage(stage).length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center py-16">
                      <div className="w-10 h-10 border-2 border-dashed border-black rounded-xl flex items-center justify-center text-muted-foreground shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                        <Package className="w-4 h-4" />
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">No orders</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {!isLoading && !error && orders.length === 0 && (
          <div className="mt-4 p-4 bg-white border-2 border-black rounded-xl text-sm text-muted-foreground shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            No orders yet. Place an order from the storefront checkout to see it here.
          </div>
        )}
      </div>
    </div>
  );
}
