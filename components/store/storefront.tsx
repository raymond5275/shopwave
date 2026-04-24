"use client";

import { useState } from "react";
import { CartProvider } from "./cart-context";
import { StoreHeader } from "./store-header";
import { CartSidebar } from "./cart-sidebar";
import { ProductCard } from "./product-card";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  category: string | null;
  stock: number;
}

interface Merchant {
  storeName: string;
  slug: string;
  logoUrl: string | null;
  description: string | null;
  products: Product[];
}

export function StoreFront({ merchant }: { merchant: Merchant }) {
  const [cartOpen, setCartOpen] = useState(false);

  // Group products by category
  const grouped = merchant.products.reduce(
    (acc, product) => {
      const cat = product.category || "Others";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(product);
      return acc;
    },
    {} as Record<string, Product[]>
  );

  const categories = Object.keys(grouped).sort();

  return (
    <div className="min-h-screen bg-slate-50">      <StoreHeader
          storeName={merchant.storeName}
          logoUrl={merchant.logoUrl}
          description={merchant.description}
          onCartOpen={() => setCartOpen(true)}
        />

        <main className="max-w-4xl mx-auto px-4 py-8 space-y-10">
          {merchant.products.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <p className="text-slate-400 text-lg font-medium">
                No products available yet
              </p>
              <p className="text-slate-300 text-sm mt-1">
                Check back soon!
              </p>
            </div>
          )}

          {categories.map((category) => (
            <section key={category}>
              <h2 className="text-lg font-bold text-slate-700 mb-4 pb-2 border-b border-slate-200">
                {category}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {grouped[category].map((product) => (
                  <ProductCard key={product.id} {...product} />
                ))}
              </div>
            </section>
          ))}
        </main>

        <CartSidebar
          slug={merchant.slug}
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
        />

        {/* Powered by footer */}
        <footer className="text-center py-6 text-xs text-slate-300">
          Powered by Shopwave
        </footer>
      </div>
  );
}