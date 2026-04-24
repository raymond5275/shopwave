import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ShoppingBag, ClipboardList, DollarSign, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const merchantId = session!.user.id;

  // Fetch today's stats
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalProducts, todayOrders, allTimeOrders] = await Promise.all([
    prisma.product.count({ where: { merchantId } }),
    prisma.order.findMany({
      where: { merchantId, createdAt: { gte: today } },
    }),
    prisma.order.count({ where: { merchantId } }),
  ]);

  const todayRevenue = todayOrders.reduce((sum: number, o: typeof todayOrders[number]) => sum + o.totalAmount, 0);
  const newOrders = todayOrders.filter((o: typeof todayOrders[number]) => o.status === "NEW").length;

  const stats = [
    {
      label: "Today's Revenue",
      value: `SGD ${todayRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: "text-green-500",
      bg: "bg-green-50",
    },
    {
      label: "Today's Orders",
      value: todayOrders.length,
      icon: ClipboardList,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      label: "New Orders",
      value: newOrders,
      icon: TrendingUp,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      label: "Total Products",
      value: totalProducts,
      icon: ShoppingBag,
      color: "text-purple-500",
      bg: "bg-purple-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          {new Date().toLocaleDateString("en-MY", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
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
                <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {allTimeOrders === 0 && (
        <Card className="border border-dashed border-slate-200 shadow-none">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mb-4">
              <ShoppingBag className="w-8 h-8 text-orange-400" />
            </div>
            <h3 className="font-semibold text-slate-700 mb-2">No orders yet</h3>
            <p className="text-slate-400 text-sm max-w-xs">
              Share your store link with customers to start receiving orders.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}