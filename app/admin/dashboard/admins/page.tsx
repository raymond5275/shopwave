import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateAdminForm } from "@/components/admin/create-admin-form";
import { EditAdminForm } from "@/components/admin/edit-admin-form";
import { Badge } from "@/components/ui/badge";

export default async function AdminsPage() {
  const session = await getServerSession(authOptions);

  const currentAdmin = await prisma.admin.findUnique({
    where: { email: session!.user.email },
  });

  const admins = await prisma.admin.findMany({
    orderBy: { createdAt: "desc" },
  });

  const isSuperAdmin = currentAdmin?.role === "SUPER_ADMIN";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Admin Accounts</h1>
        <p className="text-slate-500 text-sm mt-1">{admins.length} admins</p>
      </div>

      {/* Create Admin — Super Admin only */}
      {isSuperAdmin && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-bold text-slate-800 mb-4">Create New Admin</h2>
          <CreateAdminForm />
        </div>
      )}

      {/* Admin List */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Name</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Email</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Phone</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Role</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Status</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Joined</th>
              {isSuperAdmin && (
                <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {admins.map((admin) => (
              <tr key={admin.id} className="hover:bg-slate-100/50 transition">
                <td className="px-6 py-4 font-medium text-slate-800">
                  {admin.name}
                  {admin.id === currentAdmin?.id && (
                    <span className="ml-2 text-xs text-orange-400">(you)</span>
                  )}
                </td>
                <td className="px-6 py-4 text-slate-600 text-sm">{admin.email}</td>
                <td className="px-6 py-4 text-slate-600 text-sm">{admin.phone}</td>
                <td className="px-6 py-4">
                  <Badge className={admin.role === "SUPER_ADMIN"
                     ? "bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-50"
                      : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }>
                    {admin.role}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  <Badge className={admin.isActive
                    ? "bg-green-50 text-green-600 border-green-200 hover:bg-green-50"
                    : "bg-red-50 text-red-600 border-red-200 hover:bg-red-50"
                  }>
                    {admin.isActive ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-slate-500 text-sm">
                  {new Date(admin.createdAt).toLocaleDateString()}
                </td>
                {isSuperAdmin && (
                  <td className="px-6 py-4 text-right">
                    <EditAdminForm
                      admin={admin}
                      isSelf={admin.id === currentAdmin?.id}
                    />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}