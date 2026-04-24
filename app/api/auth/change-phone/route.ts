import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { newPhone } = await req.json();

    if (!newPhone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    // Check not taken
    const existing = await prisma.merchant.findUnique({
      where: { phone: newPhone },
    });

    if (existing && existing.id !== session.user.id) {
      return NextResponse.json(
        { error: "Phone number already registered" },
        { status: 400 }
      );
    }

    await prisma.merchant.update({
      where: { id: session.user.id },
      data: { phone: newPhone },
    });

    return NextResponse.json({ message: "Phone number updated successfully" });
  } catch (error) {
    console.error("Change phone error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}