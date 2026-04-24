import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Package } from "lucide-react";
import { DeleteProductButton } from "@/components/merchant/delete-product-button";

export default async function ProductsPage() {
  const session = await getServerSession(authOptions);
  const merchantId = session!.user.id;

  const products = await prisma.product.findMany({
    where: { merchantId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Products</h1>
          <p className="text-slate-500 text-sm mt-1">
            {products.length} product{products.length !== 1 ? "s" : ""} in your store
          </p>
        </div>
        <Link href="/dashboard/products/new">
          <Button className="bg-orange-500 hover:bg-orange-600 text-white flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Empty State */}
      {products.length === 0 && (
        <div className="border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mb-4">
            <Package className="w-8 h-8 text-orange-400" />
          </div>
          <h3 className="font-semibold text-slate-700 mb-2">No products yet</h3>
          <p className="text-slate-400 text-sm max-w-xs mb-6">
            Add your first product so customers can start ordering from your store.
          </p>
          <Link href="/dashboard/products/new">
            <Button className="bg-orange-500 hover:bg-orange-600 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add your first product
            </Button>
          </Link>
        </div>
      )}

      {/* Products Table */}
      {products.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Product
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Category
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Price
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Stock
                </th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Status
                </th>
                <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => {
                const stockStatus =
                  product.stock === 0
                    ? "out"
                    : product.stock <= 5
                    ? "low"
                    : "in";

                return (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    {/* Product */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-100"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                            <Package className="w-5 h-5 text-slate-400" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-slate-800">{product.name}</p>
                          {product.description && (
                            <p className="text-xs text-slate-400 truncate max-w-[200px]">
                              {product.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-500">
                        {product.category || "—"}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-800">
                        SGD {product.price.toFixed(2)}
                      </span>
                    </td>

                    {/* Stock */}
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-700 font-medium">
                        {product.stock} units
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4">
                      {stockStatus === "in" && (
                        <Badge className="bg-green-50 text-green-600 border-green-200 hover:bg-green-50">
                          In Stock
                        </Badge>
                      )}
                      {stockStatus === "low" && (
                        <Badge className="bg-yellow-50 text-yellow-600 border-yellow-200 hover:bg-yellow-50">
                          Low Stock
                        </Badge>
                      )}
                      {stockStatus === "out" && (
                        <Badge className="bg-red-50 text-red-600 border-red-200 hover:bg-red-50">
                          Out of Stock
                        </Badge>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/dashboard/products/${product.id}/edit`}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1 text-slate-600"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </Button>
                        </Link>
                        <DeleteProductButton productId={product.id} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}