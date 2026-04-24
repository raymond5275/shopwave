"use client";

import { useState, useEffect } from "react";
import { useCart } from "./cart-context";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Loader2,
  ShoppingBag,
  QrCode,
  Copy,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";

interface CheckoutFormProps {
  merchantId: string;
  merchantName: string;
  slug: string;
  qrCodeUrl: string | null;
}

export function CheckoutForm({
  merchantId,
  merchantName,
  slug,
  qrCodeUrl,
}: CheckoutFormProps) {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCart();
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Generate reference on mount
  const [reference] = useState(() => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let result = "SW-";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const copyReference = () => {
    navigator.clipboard.writeText(reference);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.customerName || !formData.customerPhone) {
      setError("Please fill in your name and phone number.");
      return;
    }

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchantId,
          customerName: formData.customerName,
          customerPhone: formData.customerPhone,
          items: items.map((i) => ({
            id: i.id,
            quantity: i.quantity,
            price: i.price,
          })),
          totalAmount: totalPrice,
          reference,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      clearCart();
      router.push(`/store/${slug}/order-confirmed?orderId=${data.order.id}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-400" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-center px-4">
        <ShoppingBag className="w-16 h-16 text-slate-200 mb-4" />
        <h2 className="text-xl font-bold text-slate-700 mb-2">Your cart is empty</h2>
        <p className="text-slate-400 text-sm mb-6">Add some items before checking out.</p>
        <Link href={`/store/${slug}`}>
          <Button className="bg-orange-500 hover:bg-orange-600 text-white">Back to Store</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100 px-4 py-4 sticky top-0 z-30">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <Link href={`/store/${slug}`}>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </Link>
          <h1 className="font-bold text-slate-800">Checkout</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-bold text-slate-800 mb-4">Order Summary</h2>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4 text-slate-400" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-slate-700">{item.name}</p>
                    <p className="text-xs text-slate-400">x{item.quantity}</p>
                  </div>
                </div>
                <p className="font-semibold text-slate-800 text-sm">
                  SGD {(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 mt-4 pt-4 flex justify-between">
            <span className="font-bold text-slate-800">Total</span>
            <span className="font-bold text-xl text-orange-500">
              SGD {totalPrice.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Order Reference */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-bold text-slate-800 mb-1">Your Order Reference</h2>
          <p className="text-xs text-slate-400 mb-4">
            Enter this reference number in the PayNow transfer notes so the merchant can verify your payment.
          </p>
          <div className="flex items-center gap-3 bg-orange-50 border border-orange-200 rounded-xl px-4 py-3">
            <span className="font-mono font-bold text-2xl text-orange-600 flex-1 tracking-widest">
              {reference}
            </span>
            <button
              type="button"
              onClick={copyReference}
              className="flex items-center gap-1.5 text-sm font-medium text-orange-500 hover:text-orange-600 transition"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span className="text-green-500">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-2 text-center">
            ⚠️ Please include this reference when making your PayNow transfer
          </p>
        </div>

        {/* PayNow QR */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <QrCode className="w-5 h-5 text-orange-500" />
            <h2 className="font-bold text-slate-800">Pay via PayNow QR</h2>
          </div>
          {qrCodeUrl ? (
            <div className="flex flex-col items-center gap-3">
              <img
                src={qrCodeUrl}
                alt="PayNow QR Code"
                className="w-52 h-52 object-contain border border-slate-100 rounded-xl p-2"
              />
              <p className="text-sm text-slate-500 text-center">
                Scan to pay{" "}
                <span className="font-bold text-orange-500">
                  SGD {totalPrice.toFixed(2)}
                </span>{" "}
                to <span className="font-medium">{merchantName}</span>
              </p>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl p-4 text-center">
              <p className="text-slate-400 text-sm">
                This store has not set up PayNow QR yet. Please contact the merchant directly.
              </p>
            </div>
          )}
        </div>

        {/* Customer Details */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-bold text-slate-800 mb-4">Your Details</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="customerName" className="text-slate-700">Full Name</Label>
              <Input
                id="customerName"
                name="customerName"
                placeholder="e.g. Ahmad bin Ali"
                value={formData.customerName}
                onChange={handleChange}
                disabled={loading}
                className="h-11"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="customerPhone" className="text-slate-700">Phone Number</Label>
              <Input
                id="customerPhone"
                name="customerPhone"
                placeholder="e.g. 88889999"
                value={formData.customerPhone}
                onChange={handleChange}
                disabled={loading}
                className="h-11"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-base"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Placing your order...
                </span>
              ) : (
                "I have paid — Place Order"
              )}
            </Button>
          </form>
        </div>

      </main>
    </div>
  );
}