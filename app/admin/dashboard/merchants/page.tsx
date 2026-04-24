import { prisma } from "@/lib/prisma";
import { MerchantActions } from "@/components/admin/merchant-actions";
import { EditMerchantForm } from "@/components/admin/edit-merchant-form";
import { Badge } from "@/components/ui/badge";

export default async function AdminMerchantsPage() {
  const merchants = await prisma.merchant.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { products: true, orders: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Merchants</h1>
        <p className="text-slate-500 text-sm mt-1">
          {merchants.length} total merchants
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Merchant</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Phone</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Store</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Products</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Orders</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Joined</th>
              <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {merchants.map((merchant) => (
              <tr key={merchant.id} className="hover:bg-slate-100/50 transition">
                <td className="px-6 py-4">
                  <p className="font-medium text-slate-800">{merchant.storeName}</p>
                  <p className="text-xs text-slate-500">{merchant.email}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="text-slate-600 text-sm">
                    {merchant.phone || "—"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <a
                    href={`/store/${merchant.slug}`}
                    target="_blank"
                    className="text-orange-400 hover:text-orange-300 text-sm"
                  >
                    /store/{merchant.slug}
                  </a>
                </td>
                <td className="px-6 py-4">
                  <span className="text-slate-600 text-sm">{merchant._count.products}</span>
                </td>
                <td className="px-6 py-4">
                  <span className="text-slate-600 text-sm">{merchant._count.orders}</span>
                </td>
                <td className="px-6 py-4">
                  <Badge className={merchant.isActive
                    ? "bg-green-50 text-green-600 border-green-200 hover:bg-green-50"
                    : "bg-red-50 text-red-600 border-red-200 hover:bg-red-50"
                  }>
                    {merchant.isActive ? "Active" : "Suspended"}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  <span className="text-slate-500 text-sm">
                    {new Date(merchant.createdAt).toLocaleDateString()}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <EditMerchantForm
                      merchant={{
                        id: merchant.id,
                        storeName: merchant.storeName,
                        email: merchant.email,
                        phone: merchant.phone,
                      }}
                    />
                    <MerchantActions
                      merchantId={merchant.id}
                      isActive={merchant.isActive}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}