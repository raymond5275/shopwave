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

    const body = await req.json();
    const name = body.name?.trim();
    const description = body.description?.trim();
    const category = body.category?.trim();
    const price = body.price;
    const stock = body.stock;
    const imageUrl = body.imageUrl?.trim();

    if (!name || !price) {
      return NextResponse.json(
        { error: "Name and price are required" },
        { status: 400 }
      );
    }

    const parsedPrice = typeof price === "string" ? parseFloat(price) : Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json(
        { error: "Price must be a valid number greater than 0" },
        { status: 400 }
      );
    }

    const parsedStock = typeof stock === "string" ? parseInt(stock, 10) : Number(stock);

    const product = await prisma.product.create({
      data: {
        merchantId: session.user.id,
        name,
        description: description || null,
        category: category || null,
        price: parsedPrice,
        stock: Number.isNaN(parsedStock) ? 0 : parsedStock,
        imageUrl: imageUrl || null,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}