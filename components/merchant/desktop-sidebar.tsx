import { Session } from "next-auth";
import { ShoppingBag } from "lucide-react";
import { SidebarNav } from "./sidebar-nav";

export function DesktopSidebar({ session }: { session: Session }) {
  return (
    <aside className="w-64 bg-white border-r border-slate-100 fixed top-0 left-0 h-full z-40 flex-col hidden md:flex">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
            <ShoppingBag className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-slate-800">Shopwave</span>
        </div>
        <p className="text-xs text-slate-400 mt-1 truncate">
          {session.user.name}
        </p>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4">
        <SidebarNav />
      </div>

      {/* View Store Link */}
      <div className="px-4 py-4 border-t border-slate-100">
        
        <a
          href={`/store/${session.user.slug}`}
          target="_blank"
          className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition w-full"
        >
          <span>🔗</span>
          <span>View my store</span>
        </a>
      </div>
    </aside>
  );
}