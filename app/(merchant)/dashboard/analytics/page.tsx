import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DollarSign, ShoppingBag, ClipboardList, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  const merchantId = session!.user.id;

  // Date ranges
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 7);
  weekStart.setHours(0, 0, 0, 0);

  const monthStart = new Date(now);
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  // Fetch all orders
  const [todayOrders, weekOrders, monthOrders, allOrders, products] =
    await Promise.all([
      prisma.order.findMany({
        where: { merchantId, createdAt: { gte: todayStart } },
      }),
      prisma.order.findMany({
        where: { merchantId, createdAt: { gte: weekStart } },
      }),
      prisma.order.findMany({
        where: { merchantId, createdAt: { gte: monthStart } },
      }),
      prisma.order.findMany({
        where: { merchantId },
        include: { items: { include: { product: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.findMany({
        where: { merchantId },
      }),
    ]);

  // Revenue calculations
  const todayRevenue = todayOrders.reduce((s, o) => s + o.totalAmount, 0);
  const weekRevenue = weekOrders.reduce((s, o) => s + o.totalAmount, 0);
  const monthRevenue = monthOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalRevenue = allOrders.reduce((s, o) => s + o.totalAmount, 0);

  // Top selling products
  const productSales: Record<string, { name: string; quantity: number; revenue: number; imageUrl: string | null }> = {};

  for (const order of allOrders) {
    for (const item of order.items) {
      if (!productSales[item.productId]) {
        productSales[item.productId] = {
          name: item.product.name,
          quantity: 0,
          revenue: 0,
          imageUrl: item.product.imageUrl,
        };
      }
      productSales[item.productId].quantity += item.quantity;
      productSales[item.productId].revenue += item.price * item.quantity;
    }
  }

  const topProducts = Object.values(productSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  // Last 7 days breakdown
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    date.setHours(0, 0, 0, 0);
    const nextDate = new Date(date);
    nextDate.setDate(date.getDate() + 1);

    const dayOrders = allOrders.filter(
      (o) => new Date(o.createdAt) >= date && new Date(o.createdAt) < nextDate
    );

    return {
      label: date.toLocaleDateString("en-MY", { weekday: "short", day: "numeric" }),
      orders: dayOrders.length,
      revenue: dayOrders.reduce((s, o) => s + o.totalAmount, 0),
    };
  });

  const maxRevenue = Math.max(...last7Days.map((d) => d.revenue), 1);

  const stats = [
    {
      label: "Today's Revenue",
      value: `SGD ${todayRevenue.toFixed(2)}`,
      sub: `${todayOrders.length} orders today`,
      icon: DollarSign,
      color: "text-green-500",
      bg: "bg-green-50",
    },
    {
      label: "This Week",
      value: `SGD ${weekRevenue.toFixed(2)}`,
      sub: `${weekOrders.length} orders this week`,
      icon: TrendingUp,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      label: "This Month",
      value: `SGD ${monthRevenue.toFixed(2)}`,
      sub: `${monthOrders.length} orders this month`,
      icon: ClipboardList,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      label: "All Time Revenue",
      value: `SGD ${totalRevenue.toFixed(2)}`,
      sub: `${allOrders.length} total orders`,
      icon: ShoppingBag,
      color: "text-purple-500",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Analytics</h1>
        <p className="text-slate-500 text-sm mt-1">
          Track your store's performance
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="border border-slate-100 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-500">
                  {stat.label}
                </CardTitle>
                <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-slate-800">{stat.value}</p>
                <p className="text-xs text-slate-400 mt-1">{stat.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Last 7 Days Chart */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-bold text-slate-800 mb-6">Revenue — Last 7 Days</h2>
          <div className="flex items-end gap-2 h-40">
            {last7Days.map((day) => (
              <div key={day.label} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs text-slate-500 font-medium">
                  {day.revenue > 0 ? `${day.revenue.toFixed(0)}` : ""}
                </span>
                <div className="w-full flex items-end" style={{ height: "80px" }}>
                  <div
                    className="w-full bg-orange-400 rounded-t-lg transition-all hover:bg-orange-500"
                    style={{
                      height: `${Math.max((day.revenue / maxRevenue) * 100, day.revenue > 0 ? 8 : 0)}%`,
                      minHeight: day.revenue > 0 ? "4px" : "0",
                    }}
                  />
                </div>
                <span className="text-xs text-slate-400 text-center leading-tight">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-bold text-slate-800 mb-4">Top Selling Products</h2>
          {topProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <p className="text-slate-400 text-sm">No sales data yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {topProducts.map((product, index) => (
                <div key={product.name} className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-600 w-5">
                    {index + 1}
                  </span>
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-9 h-9 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-slate-100" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {product.quantity} sold
                    </p>
                  </div>
                  <span className="text-sm font-bold text-orange-500">
                    SGD {product.revenue.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Status Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-bold text-slate-800 mb-4">Order Status Breakdown</h2>
          {allOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <p className="text-slate-400 text-sm">No orders yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {[
                { status: "NEW", label: "New", color: "bg-blue-400" },
                { status: "PREPARING", label: "Preparing", color: "bg-yellow-400" },
                { status: "COMPLETED", label: "Completed", color: "bg-green-400" },
                { status: "CANCELLED", label: "Cancelled", color: "bg-red-400" },
              ].map(({ status, label, color }) => {
                const count = allOrders.filter((o) => o.status === status).length;
                const pct = allOrders.length > 0 ? (count / allOrders.length) * 100 : 0;
                return (
                  <div key={status}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600">{label}</span>
                      <span className="font-medium text-slate-700">
                        {count} ({pct.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className={`${color} h-2 rounded-full transition-all`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Orders Summary */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-bold text-slate-800 mb-4">Recent Orders</h2>
          {allOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <p className="text-slate-400 text-sm">No orders yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {allOrders.slice(0, 5).map((order) => (
                <div key={order.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {order.customerName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(order.createdAt).toLocaleDateString("en-MY", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <span className="font-bold text-orange-500 text-sm">
                    SGD {order.totalAmount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}