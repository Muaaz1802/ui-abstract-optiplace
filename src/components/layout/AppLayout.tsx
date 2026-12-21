import { useState } from "react";
import { Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import { AppSidebar } from "./AppSidebar";
import { MobileSidebar } from "./MobileSidebar";
import { TopBar } from "./TopBar";

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <MobileSidebar />
      {/* Content area offset by sidebar width */}
      <div className={cn("flex flex-1 flex-col min-w-0 transition-[margin] duration-200", collapsed ? "lg:ml-[68px]" : "lg:ml-60")}>
        <TopBar />
        <main className="flex-1 bg-background">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
