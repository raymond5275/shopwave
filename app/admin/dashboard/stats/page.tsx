import { prisma } from "@/lib/prisma";
import { DollarSign, ShoppingBag, ClipboardList, Users, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminStatsPage() {
  const now = new Date();

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 7);

  const monthStart = new Date(now);
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [
    totalMerchants,
    newMerchantsToday,
    totalOrders,
    todayOrders,
    weekOrders,
    monthOrders,
    totalProducts,
    allRevenue,
    todayRevenue,
    weekRevenue,
    monthRevenue,
    topMerchants,
  ] = await Promise.all([
    prisma.merchant.count(),
    prisma.merchant.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.order.count(),
    prisma.order.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.order.count({ where: { createdAt: { gte: weekStart } } }),
    prisma.order.count({ where: { createdAt: { gte: monthStart } } }),
    prisma.product.count(),
    prisma.order.aggregate({ _sum: { totalAmount: true }, where: { status: "COMPLETED" } }),
    prisma.order.aggregate({ _sum: { totalAmount: true }, where: { status: "COMPLETED", createdAt: { gte: todayStart } } }),
    prisma.order.aggregate({ _sum: { totalAmount: true }, where: { status: "COMPLETED", createdAt: { gte: weekStart } } }),
    prisma.order.aggregate({ _sum: { totalAmount: true }, where: { status: "COMPLETED", createdAt: { gte: monthStart } } }),
    prisma.merchant.findMany({
      take: 5,
      include: {
        _count: { select: { orders: true } },
        orders: {
          where: { status: "COMPLETED" },
          select: { totalAmount: true },
        },
      },
      orderBy: { orders: { _count: "desc" } },
    }),
  ]);

  const stats = [
  {
    label: "Total Merchants",
    value: totalMerchants,
    sub: `+${newMerchantsToday} today`,
    icon: Users,
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    label: "Total Products",
    value: totalProducts,
    sub: "Across all stores",
    icon: ShoppingBag,
    color: "text-purple-500",
    bg: "bg-purple-50",
  },
  {
    label: "Total Orders",
    value: totalOrders,
    sub: `${todayOrders} today`,
    icon: ClipboardList,
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
  {
    label: "All Time Revenue",
    value: `SGD ${(allRevenue._sum.totalAmount || 0).toFixed(2)}`,
    sub: "Completed orders only",
    icon: DollarSign,
    color: "text-green-500",
    bg: "bg-green-50",
  },
];

  const revenueStats = [
    { label: "Today", value: todayRevenue._sum.totalAmount || 0, orders: todayOrders },
    { label: "This Week", value: weekRevenue._sum.totalAmount || 0, orders: weekOrders },
    { label: "This Month", value: monthRevenue._sum.totalAmount || 0, orders: monthOrders },
    { label: "All Time", value: allRevenue._sum.totalAmount || 0, orders: totalOrders },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Platform Statistics</h1>
        <p className="text-slate-500 text-sm mt-1">Overview of your entire platform</p>
      </div>

      {/* Main Stats */}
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

      {/* Revenue Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-green-600" />
          <h2 className="font-bold text-slate-800">Revenue Breakdown</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {revenueStats.map((r) => (
            <div key={r.label} className="bg-slate-100/50 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">{r.label}</p>
              <p className="text-xl font-bold text-green-600">
                SGD {r.value.toFixed(2)}
              </p>
              <p className="text-xs text-slate-500 mt-1">{r.orders} orders</p>
            </div>
          ))}
        </div>
      </div>

      {/* Top Merchants */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-bold text-slate-800 mb-4">Top Merchants by Orders</h2>
        <div className="space-y-3">
          {topMerchants.map((merchant, index) => {
            const revenue = merchant.orders.reduce((sum, o) => sum + o.totalAmount, 0);
            return (
              <div key={merchant.id} className="flex items-center gap-4 py-2 border-b border-slate-200 last:border-0">
                <span className="text-slate-500 font-bold w-5">{index + 1}</span>
                {merchant.logoUrl && merchant.logoUrl.startsWith('/uploads/') ? (
  <img src={merchant.logoUrl} alt={merchant.storeName} className="w-9 h-9 rounded-lg object-cover border border-slate-100" />
                ) : (
                  <div className="w-9 h-9 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-sm">{merchant.storeName.charAt(0).toUpperCase()}</span>
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-medium text-slate-800">{merchant.storeName}</p>
                  <p className="text-xs text-slate-500">{merchant.email}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-orange-400">SGD {revenue.toFixed(2)}</p>
                  <p className="text-xs text-slate-500">{merchant._count.orders} orders</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}