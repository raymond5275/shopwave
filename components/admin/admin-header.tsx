"use client";

import { signOut } from "next-auth/react";
import { Session } from "next-auth";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

export function AdminHeader({ session, admin }: { session: Session; admin: any }) {
  return (
    <header className="h-16 bg-white border-b border-slate-100 px-6 flex items-center justify-between">
  <div>
    <p className="text-sm text-slate-500">Welcome back,</p>
    <p className="font-semibold text-slate-800">{admin.name}</p>
  </div>
  <Button
    variant="outline"
    size="sm"
    onClick={() => signOut({ callbackUrl: "/login" })}
    className="flex items-center gap-2 text-slate-600 border-slate-200 hover:bg-slate-50"
  >
    <LogOut className="w-4 h-4" />
    Log out
  </Button>
</header>
  );
}