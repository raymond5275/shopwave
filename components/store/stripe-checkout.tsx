"use client";

import { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { useCart } from "./cart-context";
import { StripePaymentForm } from "./stripe-payment-form";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

interface StripeCheckoutProps {
  merchantId: string;
  slug: string;
  customerName: string;
  customerPhone: string;
}

export function StripeCheckout({
  merchantId,
  slug,
  customerName,
  customerPhone,
}: StripeCheckoutProps) {
  const router = useRouter();
  const { items, clearCart } = useCart();
  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!items.length) return;

    fetch("/api/stripe/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        merchantId,
        customerName,
        customerPhone,
        items: items.map((i) => ({
          id: i.id,
          quantity: i.quantity,
          price: i.price,
        })),
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setClientSecret(data.clientSecret);
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to initialize payment.");
        setLoading(false);
      });
  }, []);

  const handleSuccess = (paymentIntentId: string) => {
    clearCart();
    router.push(`/store/${slug}/order-confirmed?paymentId=${paymentIntentId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-orange-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
        {error}
      </div>
    );
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          theme: "stripe",
          variables: {
            colorPrimary: "#f97316",
          },
        },
      }}
    >
      <StripePaymentForm slug={slug} onSuccess={handleSuccess} />
    </Elements>
  );
}