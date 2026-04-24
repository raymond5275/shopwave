"use client";

import { useCart } from "./cart-context";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Plus, Check } from "lucide-react";
import { useState } from "react";

interface ProductCardProps {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  stock: number;
}

export function ProductCard({
  id,
  name,
  description,
  price,
  imageUrl,
  stock,
}: ProductCardProps) {
  const { addItem, items } = useCart();
  const [added, setAdded] = useState(false);

  const inCart = items.find((i) => i.id === id);
  const isOutOfStock = stock === 0;

  const handleAdd = () => {
    addItem({ id, name, price, imageUrl });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Image */}
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-44 object-cover"
        />
      ) : (
        <div className="w-full h-44 bg-slate-100 flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-slate-300" />
        </div>
      )}

      {/* Content */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-slate-800">{name}</h3>
          {description && (
            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
              {description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="font-bold text-orange-500">
            SGD {price.toFixed(2)}
          </span>

          {isOutOfStock ? (
            <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1.5 rounded-lg">
              Out of stock
            </span>
          ) : (
            <Button
              size="sm"
              onClick={handleAdd}
              className={`flex items-center gap-1.5 transition-all ${
                added
                  ? "bg-green-500 hover:bg-green-500"
                  : "bg-orange-500 hover:bg-orange-600"
              } text-white`}
            >
              {added ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Added
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  {inCart ? `Add more` : "Add to cart"}
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}