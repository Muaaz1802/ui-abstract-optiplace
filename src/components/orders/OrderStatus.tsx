import { CheckCircle2, Clock, Package, RotateCcw, Truck, XCircle } from "lucide-react";
import type { OrderStatus } from "@/data/catalog";
import { cn } from "@/lib/utils";

export const ORDER_STAGES: OrderStatus[] = ["placed", "processing", "shipped", "delivered"];

export const orderStatusConfig: Record<
  OrderStatus,
  { label: string; description: string; badge: string; icon: React.ReactNode; dot: string }
> = {
  placed: {
    label: "Placed",
    description: "We've received your order and are getting it ready.",
    badge: "bg-sky-500/10 text-sky-700 border-sky-600/30",
    icon: <Clock size={13} />,
    dot: "bg-sky-500",
  },
  processing: {
    label: "Processing",
    description: "Your order is being picked and packed.",
    badge: "bg-amber-500/10 text-amber-700 border-amber-600/30",
    icon: <Package size={13} />,
    dot: "bg-amber-500",
  },
  shipped: {
    label: "Shipped",
    description: "Your pair is on the way.",
    badge: "bg-blue-500/10 text-blue-700 border-blue-600/30",
    icon: <Truck size={13} />,
    dot: "bg-blue-500",
  },
  delivered: {
    label: "Delivered",
    description: "Delivered. Enjoy the new pair!",
    badge: "bg-emerald-500/10 text-emerald-700 border-emerald-600/30",
    icon: <CheckCircle2 size={13} />,
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    description: "This order was cancelled. Contact support if you need help.",
    badge: "bg-red-500/10 text-red-700 border-red-600/30",
    icon: <XCircle size={13} />,
    dot: "bg-red-500",
  },
  returned: {
    label: "Returned",
    description: "This order was returned and is being processed.",
    badge: "bg-muted text-muted-foreground border-black/20",
    icon: <RotateCcw size={13} />,
    dot: "bg-gray-400",
  },
};

export function formatOrderDate(value?: string, withTime = true) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  });
}

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const config = orderStatusConfig[status] ?? orderStatusConfig.placed;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border-2",
        config.badge,
        className
      )}
    >
      {config.icon}
      {config.label}
    </span>
  );
}

export function OrderStatusTimeline({
  status,
  createdAt,
  updatedAt,
}: {
  status: OrderStatus;
  createdAt?: string;
  updatedAt?: string;
}) {
  const currentIndex = ORDER_STAGES.indexOf(status);
  const isTerminal = status === "cancelled" || status === "returned";
  const config = orderStatusConfig[status] ?? orderStatusConfig.placed;

  return (
    <div>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3">
          <div className={cn("w-10 h-10 rounded-xl border-2 border-black flex items-center justify-center shrink-0", config.badge)}>
            {config.icon}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">Current status: {config.label}</p>
            <p className="text-xs text-gray-500 mt-0.5">{config.description}</p>
          </div>
        </div>
      </div>

      {isTerminal ? (
        <div className={cn("p-3 rounded-xl border-2 text-xs font-medium", config.badge)}>
          Last updated {formatOrderDate(updatedAt)}
        </div>
      ) : (
        <div className="relative flex justify-between">
          <div className="absolute left-[10%] right-[10%] top-3 h-0.5 bg-gray-200" />
          <div
            className="absolute left-[10%] top-3 h-0.5 bg-primary transition-all duration-500"
            style={{ width: `${Math.max(0, Math.min(currentIndex, 3)) * 26.66}%` }}
          />
          {ORDER_STAGES.map((stage, index) => {
            const done = index <= currentIndex;
            const stageConfig = orderStatusConfig[stage];
            return (
              <div key={stage} className="relative z-10 flex flex-col items-center flex-1 gap-2">
                <div
                  className={cn(
                    "w-6 h-6 rounded-full border-2 border-black flex items-center justify-center transition-colors",
                    done ? "bg-primary text-white" : "bg-white text-gray-400"
                  )}
                >
                  {done ? <CheckCircle2 size={13} /> : <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />}
                </div>
                <span className={cn("text-[10px] font-semibold uppercase tracking-wide", done ? "text-gray-900" : "text-gray-400")}>
                  {stageConfig.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-black/10 flex items-center justify-between gap-3 text-[11px] text-gray-500">
        <span>Placed {formatOrderDate(createdAt)}</span>
        <span className="font-semibold text-gray-700">Updated {formatOrderDate(updatedAt)}</span>
      </div>
    </div>
  );
}
