"use client";

import { useState } from "react";
import { Session } from "next-auth";
import { ShoppingBag, Menu, X } from "lucide-react";
import { SidebarNav } from "./sidebar-nav";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function MobileSidebar({ session }: { session: Session }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Hamburger Button - only on mobile */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed bottom-4 right-4 z-50 w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center shadow-lg hover:bg-orange-600 transition"
      >
        <Menu className="w-5 h-5 text-white" />
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <div
        className={`fixed top-0 left-0 h-full w-72 bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300 md:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-slate-800">Shopwave</span>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100"
          >
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-slate-100">
          <p className="text-xs text-slate-400">Logged in as</p>
          <p className="font-medium text-slate-700 truncate">{session.user.name}</p>
        </div>

        {/* Navigation */}
        <div className="flex-1 py-4" onClick={() => setOpen(false)}>
          <SidebarNav />
        </div>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-slate-100 space-y-2">
          
          <a
            href={`/store/${session.user.slug}`}
            target="_blank"
            className="flex items-center gap-2 px-3 py-2 text-sm text-slate-500 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition w-full"
          >
            <span>🔗</span>
            <span>View my store</span>
          </a>
          <Button
            variant="outline"
            size="sm"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full text-slate-600"
          >
            Log out
          </Button>
        </div>
      </div>
    </>
  );
}