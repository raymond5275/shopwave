import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Check only mode — validate email & slug without creating account
    if (body.checkOnly) {
      const { email, storeName } = body;

      const slug = storeName
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

      const existingEmail = await prisma.merchant.findUnique({
        where: { email },
      });
      if (existingEmail) {
        return NextResponse.json(
          { error: "Email already registered" },
          { status: 400 }
        );
      }

      const existingSlug = await prisma.merchant.findUnique({
        where: { slug },
      });
      if (existingSlug) {
        return NextResponse.json(
          { error: "Store name already taken, please choose another" },
          { status: 400 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    // Normal signup flow (legacy — kept for compatibility)
    const { storeName, email, password } = body;

    if (!storeName || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const existing = await prisma.merchant.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 }
      );
    }

    const slug = storeName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const existingSlug = await prisma.merchant.findUnique({ where: { slug } });
    if (existingSlug) {
      return NextResponse.json(
        { error: "Store name already taken, please choose another" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const merchant = await prisma.merchant.create({
      data: {
        storeName,
        email,
        password: hashedPassword,
        slug,
      },
    });

    return NextResponse.json(
      { message: "Account created successfully", merchantId: merchant.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("FULL ERROR:", error);
    return NextResponse.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}