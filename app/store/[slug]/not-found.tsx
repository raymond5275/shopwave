import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StoreNotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-center px-4">
      <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mb-6">
        <ShoppingBag className="w-10 h-10 text-orange-300" />
      </div>
      <h1 className="text-3xl font-bold text-slate-800 mb-2">Store not found</h1>
      <p className="text-slate-400 text-sm mb-8 max-w-xs">
        This store doesn't exist or may have been removed.
      </p>
      <Link href="/">
        <Button className="bg-orange-500 hover:bg-orange-600 text-white">
          Back to Shopwave
        </Button>
      </Link>
    </div>
  );
}