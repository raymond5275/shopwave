import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ClipboardList } from "lucide-react";
import { OrderStatusBadge } from "@/components/merchant/order-status-badge";
import { OrderStatusUpdater } from "@/components/merchant/order-status-updater";
import { PaymentProofViewer } from "@/components/merchant/payment-proof-viewer";
import Link from "next/link";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await getServerSession(authOptions);
  const merchantId = session!.user.id;
  const { status } = await searchParams;

  const validStatus = ["NEW", "PREPARING", "COMPLETED", "CANCELLED"];
  const filterStatus = status && validStatus.includes(status) ? status : null;

  const orders = await prisma.order.findMany({
    where: {
      merchantId,
      ...(filterStatus ? { status: filterStatus as any } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      items: {
        include: { product: true },
      },
    },
  });

  const counts = await prisma.order.groupBy({
    by: ["status"],
    where: { merchantId },
    _count: true,
  });

  const countMap = counts.reduce((acc, c) => {
    acc[c.status] = c._count;
    return acc;
  }, {} as Record<string, number>);

  const tabs = [
    { label: "All", value: null },
    { label: "New", value: "NEW" },
    { label: "Preparing", value: "PREPARING" },
    { label: "Completed", value: "COMPLETED" },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
        <p className="text-slate-500 text-sm mt-1">
          {orders.length} order{orders.length !== 1 ? "s" : ""} {filterStatus ? `(${filterStatus.toLowerCase()})` : "total"}
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map((tab) => {
          const isActive = filterStatus === tab.value;
          const count = tab.value ? (countMap[tab.value] || 0) : Object.values(countMap).reduce((a, b) => a + b, 0);
          return (
            <Link
              key={tab.label}
              href={tab.value ? `/dashboard/orders?status=${tab.value}` : "/dashboard/orders"}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-2 ${
                isActive
                  ? "bg-orange-500 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:border-orange-300"
              }`}
            >
              {tab.label}
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${isActive ? "bg-orange-400 text-white" : "bg-slate-100 text-slate-500"}`}>
                {count}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Empty State */}
      {orders.length === 0 && (
        <div className="border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mb-4">
            <ClipboardList className="w-8 h-8 text-orange-400" />
          </div>
          <h3 className="font-semibold text-slate-700 mb-2">No orders found</h3>
          <p className="text-slate-400 text-sm max-w-xs">
            {filterStatus
              ? `No ${filterStatus.toLowerCase()} orders yet.`
              : "Share your store link with customers to start receiving orders."}
          </p>
        </div>
      )}

      {/* Orders List */}
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5"
          >
            {/* Order Header */}
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <OrderStatusBadge status={order.status} />
                  <span className="text-xs text-slate-400 font-mono">
                    {order.reference || `#${order.id.slice(-8).toUpperCase()}`}
                  </span>
                </div>
                <p className="font-semibold text-slate-800">{order.customerName}</p>
                <p className="text-sm text-slate-500">{order.customerPhone}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {new Date(order.createdAt).toLocaleString("en-MY", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-orange-500">
                  SGD {order.totalAmount.toFixed(2)}
                </p>
                <p className="text-xs text-slate-400">
                  {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-slate-50 rounded-xl p-3 mb-4 space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {item.product.imageUrl ? (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="w-8 h-8 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-slate-200" />
                    )}
                    <span className="text-sm text-slate-700 font-medium">
                      {item.product.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">x{item.quantity}</span>
                    <span className="text-sm font-semibold text-slate-700">
                      SGD {(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between">
              <PaymentProofViewer proofUrl={order.paymentProofUrl} />
              <OrderStatusUpdater
                orderId={order.id}
                currentStatus={order.status}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}