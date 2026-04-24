import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ adminId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const currentAdmin = await prisma.admin.findUnique({
      where: { email: session.user.email },
    });

    if (!currentAdmin || currentAdmin.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Only super admins can edit admin accounts" },
        { status: 403 }
      );
    }

    const { adminId } = await params;
    const { name, phone, role, isActive, newPassword } = await req.json();

    const updateData: any = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (role) updateData.role = role;
    if (typeof isActive === "boolean") updateData.isActive = isActive;
    if (newPassword) {
      updateData.password = await bcrypt.hash(newPassword, 12);
    }

    const updated = await prisma.admin.update({
      where: { id: adminId },
      data: updateData,
    });

    return NextResponse.json({ message: "Admin updated", admin: updated });
  } catch (error) {
    console.error("Edit admin error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}