import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function MerchantOrdersPage({
  params,
}: {
  params: Promise<{ merchantId: string }>;
}) {
  const { merchantId } = await params;

  const merchant = await prisma.merchant.findUnique({
    where: { id: merchantId },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        include: {
          items: { include: { product: true } },
        },
      },
    },
  });

  if (!merchant) notFound();

  const statusColors: Record<string, string> = {
  NEW: "bg-blue-50 text-blue-600 border-blue-200",
  PREPARING: "bg-yellow-50 text-yellow-600 border-yellow-200",
  COMPLETED: "bg-green-50 text-green-600 border-green-200",
  CANCELLED: "bg-red-50 text-red-600 border-red-200",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/dashboard/orders">
          <Button variant="outline" size="sm" className="border-slate-200 text-slate-600 hover:text-white hover:bg-slate-100 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-black">{merchant.storeName}</h1>
          <p className="text-slate-500 text-sm">{merchant.orders.length} total orders</p>
        </div>
      </div>

      {/* Empty State */}
      {merchant.orders.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center py-20 text-center">
          <p className="text-slate-500">No orders yet for this store</p>
        </div>
      )}

      {/* Orders */}
      <div className="space-y-4">
        {merchant.orders.map((order) => (
          <div key={order.id} className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge className={`${statusColors[order.status]} hover:${statusColors[order.status]}`}>
                    {order.status}
                  </Badge>
                  <span className="text-xs text-slate-500 font-mono">
                    {order.reference || `#${order.id.slice(-8).toUpperCase()}`}
                  </span>
                </div>
                <p className="font-medium text-white">{order.customerName}</p>
                <p className="text-xs text-slate-500">{order.customerPhone}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {new Date(order.createdAt).toLocaleDateString("en-SG", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-orange-400">
                  SGD {order.totalAmount.toFixed(2)}
                </p>
                <p className="text-xs text-slate-500">
                  {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            <div className="bg-slate-100/50 rounded-xl p-3 space-y-1">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-slate-600">
                    {item.product.name} x{item.quantity}
                  </span>
                  <span className="text-slate-500">
                    SGD {(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}