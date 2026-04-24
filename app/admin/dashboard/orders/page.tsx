import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export default async function AdminOrdersPage() {
  const merchants = await prisma.merchant.findMany({
    orderBy: { storeName: "asc" },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const totalOrders = merchants.reduce((sum, m) => sum + m.orders.length, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Orders by Store</h1>
        <p className="text-slate-500 text-sm mt-1">
          {totalOrders} total orders across {merchants.length} stores
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {merchants.map((merchant) => {
          const newOrders = merchant.orders.filter((o) => o.status === "NEW").length;
          const preparingOrders = merchant.orders.filter((o) => o.status === "PREPARING").length;
          const completedOrders = merchant.orders.filter((o) => o.status === "COMPLETED").length;
          const lastOrder = merchant.orders[0];

          return (
            <Link
              key={merchant.id}
              href={`/admin/dashboard/orders/${merchant.id}`}
            >
              <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-orange-500 hover:bg-slate-100/50 transition cursor-pointer group">
                {/* Store Header */}
                <div className="flex items-center gap-3 mb-4">
                  {merchant.logoUrl && merchant.logoUrl.startsWith('/uploads/') ? (
  <img
    src={merchant.logoUrl}
    alt={merchant.storeName}
    className="w-10 h-10 rounded-xl object-cover border border-slate-100"
  />
                  ) : (
                    <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-sm">
                        {merchant.storeName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 truncate group-hover:text-orange-400 transition">
                      {merchant.storeName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{merchant.email}</p>
                  </div>
                </div>

                {/* Store Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Joined</span>
                    <span className="text-slate-600">
                      {new Date(merchant.createdAt).toLocaleDateString("en-SG", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Last Order</span>
                    <span className="text-slate-600">
                      {lastOrder
                        ? new Date(lastOrder.createdAt).toLocaleDateString("en-SG", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "No orders yet"}
                    </span>
                  </div>
                </div>

                {/* Order Stats */}
                <div className="border-t border-slate-200 pt-4 grid grid-cols-3 gap-2">
                  <div className="text-center">
                    <p className="text-xl font-bold text-blue-500">{newOrders}</p>
                    <p className="text-xs text-slate-500 mt-0.5">New</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-yellow-500">{preparingOrders}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Pending</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-green-600">{completedOrders}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Completed</p>
                  </div>
                </div>

                {/* Total */}
                <div className="mt-3 bg-slate-100/50 rounded-xl px-4 py-2 flex justify-between items-center">
                  <span className="text-xs text-slate-500">Total Orders</span>
                  <span className="font-bold text-slate-800">{merchant.orders.length}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {merchants.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center py-20 text-center">
          <ShoppingBag className="w-12 h-12 text-slate-600 mb-3" />
          <p className="text-slate-500">No merchants yet</p>
        </div>
      )}
    </div>
  );
}