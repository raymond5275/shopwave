import { prisma } from "@/lib/prisma";
import { Users, ShoppingBag, ClipboardList, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminDashboardPage() {
  const [totalMerchants, activeMerchants, totalOrders, totalProducts] =
    await Promise.all([
      prisma.merchant.count(),
      prisma.merchant.count({ where: { isActive: true } }),
      prisma.order.count(),
      prisma.product.count(),
    ]);

  const revenueResult = await prisma.order.aggregate({
    _sum: { totalAmount: true },
    where: { status: "COMPLETED" },
  });

  const totalRevenue = revenueResult._sum.totalAmount || 0;

  const recentMerchants = await prisma.merchant.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const stats = [
    {
      label: "Total Merchants",
      value: totalMerchants,
      sub: `${activeMerchants} active`,
      icon: Users,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      label: "Total Orders",
      value: totalOrders,
      sub: "All time",
      icon: ClipboardList,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      label: "Total Products",
      value: totalProducts,
      sub: "Across all stores",
      icon: ShoppingBag,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      label: "Platform Revenue",
      value: `SGD ${totalRevenue.toFixed(2)}`,
      sub: "Completed orders",
      icon: DollarSign,
      color: "text-green-500",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Admin Overview</h1>
        <p className="text-slate-500 text-sm mt-1">Platform-wide statistics</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="bg-white border-slate-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">
                  {stat.label}
                </CardTitle>
                <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Merchants */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-bold text-slate-800 mb-4">Recently Joined Merchants</h2>
        <div className="space-y-3">
          {recentMerchants.map((merchant) => (
            <div key={merchant.id} className="flex items-center justify-between py-2 border-b border-slate-200 last:border-0">
              <div>
                <p className="font-medium text-slate-800">{merchant.storeName}</p>
                <p className="text-xs text-slate-500">{merchant.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-full ${merchant.isActive ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}>
                  {merchant.isActive ? "Active" : "Suspended"}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(merchant.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}