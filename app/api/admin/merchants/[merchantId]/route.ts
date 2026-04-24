import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ merchantId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { merchantId } = await params;

    const merchant = await prisma.merchant.findUnique({
      where: { id: merchantId },
    });

    if (!merchant) {
      return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
    }

    return NextResponse.json({ merchant });
  } catch (error) {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ merchantId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { merchantId } = await params;
    const { action, newPassword, name, email, phone, storeName } = await req.json();

    if (action === "suspend") {
      await prisma.merchant.update({
        where: { id: merchantId },
        data: { isActive: false },
      });
      return NextResponse.json({ message: "Merchant suspended" });
    }

    if (action === "activate") {
      await prisma.merchant.update({
        where: { id: merchantId },
        data: { isActive: true },
      });
      return NextResponse.json({ message: "Merchant activated" });
    }

    if (action === "reset-password" && newPassword) {
      const hashed = await bcrypt.hash(newPassword, 12);
      await prisma.merchant.update({
        where: { id: merchantId },
        data: { password: hashed },
      });
      return NextResponse.json({ message: "Password reset successfully" });
    }

    if (action === "edit-contact") {
      // Check email not taken by another merchant
      if (email) {
        const existing = await prisma.merchant.findUnique({ where: { email } });
        if (existing && existing.id !== merchantId) {
          return NextResponse.json(
            { error: "Email already registered by another merchant" },
            { status: 400 }
          );
        }
      }

      // Check phone not taken by another merchant
      if (phone) {
        const existingPhone = await prisma.merchant.findUnique({ where: { phone } });
        if (existingPhone && existingPhone.id !== merchantId) {
          return NextResponse.json(
            { error: "Phone already registered by another merchant" },
            { status: 400 }
          );
        }
      }

      const updateData: any = {};
      if (storeName) updateData.storeName = storeName;
      if (email) updateData.email = email;
      if (phone) updateData.phone = phone;

      await prisma.merchant.update({
        where: { id: merchantId },
        data: updateData,
      });

      return NextResponse.json({ message: "Merchant contact updated" });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Admin merchant action error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}