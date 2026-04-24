import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";

export default async function OrderConfirmedPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ orderId?: string; paymentId?: string }>;
}) {
  const { slug } = await params;
  const { orderId, paymentId } = await searchParams;

  let order = null;

  if (orderId) {
    order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">

        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-green-500" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-slate-800 mb-2">
          Order Placed! 🎉
        </h1>
        <p className="text-slate-500 text-sm mb-6">
          Thank you! Your order has been received. The merchant will prepare it shortly.
        </p>

        {order && (
          <div className="bg-slate-50 rounded-xl p-4 text-left mb-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Order ID</span>
              <span className="font-mono text-xs text-slate-600 truncate max-w-[160px]">
                #{order.id.slice(-8).toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Name</span>
              <span className="font-medium text-slate-700">{order.customerName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Phone</span>
              <span className="font-medium text-slate-700">{order.customerPhone}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Total Paid</span>
              <span className="font-bold text-orange-500">
                SGD {order.totalAmount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Items</span>
              <span className="font-medium text-slate-700">
                {order.items.length} item{order.items.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        )}

        {paymentId && !order && (
          <div className="bg-green-50 rounded-xl p-4 text-center mb-6">
            <p className="text-green-600 text-sm font-medium">
              Payment confirmed! Your order is being processed.
            </p>
          </div>
        )}

        {/* Telegram Connect for Buyer */}
        {order && (
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4 text-left">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-blue-500">💬</span>
              <p className="font-semibold text-blue-700 text-sm">
                Get order updates on Telegram
              </p>
            </div>
            <p className="text-xs text-blue-600 mb-3">
              Connect Telegram to receive live updates when your order is being prepared and completed.
            </p>
            <a
              href={`https://t.me/${process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME}?start=order_${order.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              💬 Connect Telegram
            </a>
          </div>
        )}

        <Link href={`/store/${slug}`}>
          <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
            Back to Store
          </Button>
        </Link>
      </div>
    </div>
  );
}