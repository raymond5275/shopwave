"use client";

import { useCart } from "./cart-context";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

export function StoreHeader({
  storeName,
  logoUrl,
  description,
  onCartOpen,
}: {
  storeName: string;
  logoUrl: string | null;
  description: string | null;
  onCartOpen: () => void;
}) {
  const { totalItems } = useCart();

  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={storeName}
              className="w-10 h-10 rounded-xl object-cover"
            />
          ) : (
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {storeName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div>
            <h1 className="font-bold text-slate-800">{storeName}</h1>
            {description && (
              <p className="text-xs text-slate-400 truncate max-w-[200px]">
                {description}
              </p>
            )}
          </div>
        </div>

        <Button
          onClick={onCartOpen}
          variant="outline"
          className="relative flex items-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Cart</span>
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
              {totalItems}
            </span>
          )}
        </Button>
      </div>
    </header>
  );
}