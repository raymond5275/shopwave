import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { storeName, description, logoUrl, qrCodeUrl, whatsappNumber } =
      await req.json();

    if (!storeName) {
      return NextResponse.json(
        { error: "Store name is required" },
        { status: 400 }
      );
    }

    const updated = await prisma.merchant.update({
      where: { id: session.user.id },
      data: {
        storeName,
        description: description || null,
        logoUrl: logoUrl || null,
        qrCodeUrl: qrCodeUrl || null,
        whatsappNumber: whatsappNumber || null,
      },
    });

    return NextResponse.json({ merchant: updated }, { status: 200 });
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}