import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { MobileSidebar } from "@/components/merchant/mobile-sidebar";
import { DesktopSidebar } from "@/components/merchant/desktop-sidebar";
import { DashboardHeader } from "@/components/merchant/dashboard-header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  // Block admins from merchant dashboard
  if ((session.user as any).role === "admin") {
    redirect("/admin/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <DesktopSidebar session={session} />

      {/* Main Content */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <DashboardHeader session={session} />
        <main className="flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar */}
      <MobileSidebar session={session} />
    </div>
  );
}