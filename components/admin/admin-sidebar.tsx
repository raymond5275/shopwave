"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, LayoutDashboard, Users, ClipboardList, BarChart3, UserCog } from "lucide-react";
import { cn } from "@/lib/utils";
import { Session } from "next-auth";

const navItems = [
  { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Merchants", href: "/admin/dashboard/merchants", icon: Users },
  { label: "Orders", href: "/admin/dashboard/orders", icon: ClipboardList },
  { label: "Stats", href: "/admin/dashboard/stats", icon: BarChart3 },
  { label: "Admins", href: "/admin/dashboard/admins", icon: UserCog },
];

export function AdminSidebar({ session, admin }: { session: Session; admin: any }) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-slate-200 fixed top-0 left-0 h-full z-40 flex-col hidden md:flex">
  <div className="px-6 py-5 border-b border-slate-100">
  <div className="flex items-center gap-2">
    <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
      <span className="text-white font-bold text-sm">S</span>
    </div>
    <div>
      <p className="font-bold text-slate-800 text-sm">Shopwave Admin</p>
      <p className="text-xs text-slate-400">{admin.role}</p>
    </div>
  </div>
</div>

  <nav className="flex-1 px-3 py-4 space-y-1">
    {navItems.map((item) => {
      const isActive = pathname === item.href;
      const Icon = item.icon;
      return (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition",
            isActive
              ? "bg-orange-50 text-orange-600"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-800"
          )}
        >
          <Icon className={`w-4 h-4 ${isActive ? "text-orange-500" : "text-slate-500"}`} />
          {item.label}
        </Link>
      );
    })}
  </nav>
</aside>
  );
}