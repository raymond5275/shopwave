"use client";

import { signOut } from "next-auth/react";
import { Session } from "next-auth";
import { Button } from "@/components/ui/button";
import { LogOut, Bell } from "lucide-react";

export function DashboardHeader({ session }: { session: Session }) {
  return (
    <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between sticky top-0 z-30">
      <div>
        <p className="text-sm text-slate-400">Welcome back,</p>
        <p className="font-semibold text-slate-800">{session.user.name}</p>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600">
          <Bell className="w-5 h-5" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-2 text-slate-600"
        >
          <LogOut className="w-4 h-4" />
          Log out
        </Button>
      </div>
    </header>
  );
}