"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface OrderStatusUpdaterProps {
  orderId: string;
  currentStatus: string;
}

const nextStatus: Record<string, { label: string; value: string; color: string }> = {
  NEW: {
    label: "Mark as Preparing",
    value: "PREPARING",
    color: "bg-yellow-500 hover:bg-yellow-600",
  },
  PREPARING: {
    label: "Mark as Completed",
    value: "COMPLETED",
    color: "bg-green-500 hover:bg-green-600",
  },
};

export function OrderStatusUpdater({
  orderId,
  currentStatus,
}: OrderStatusUpdaterProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const next = nextStatus[currentStatus];
  if (!next) return null;

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next.value }),
      });

      if (res.ok) {
        router.refresh();
      } else {
        alert("Failed to update order status.");
      }
    } catch (err) {
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="sm"
      onClick={handleUpdate}
      disabled={loading}
      className={`${next.color} text-white flex items-center gap-1.5`}
    >
      {loading ? (
        <Loader2 className="w-3 h-3 animate-spin" />
      ) : null}
      {next.label}
    </Button>
  );
}