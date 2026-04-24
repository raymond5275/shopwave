import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { phone, otp, purpose, ...rest } = await req.json();

    if (!phone || !otp) {
      return NextResponse.json(
        { error: "Phone and OTP are required" },
        { status: 400 }
      );
    }

    if (purpose === "signup") {
      const pendingOtp = await prisma.pendingOTP.findUnique({
        where: { phone },
      });

      if (!pendingOtp) {
        return NextResponse.json(
          { error: "OTP not found. Please request a new one." },
          { status: 400 }
        );
      }

      if (new Date() > pendingOtp.otpExpiry) {
        await prisma.pendingOTP.delete({ where: { phone } });
        return NextResponse.json(
          { error: "OTP has expired. Please request a new one." },
          { status: 400 }
        );
      }

      if (pendingOtp.otp !== otp) {
        return NextResponse.json(
          { error: "Invalid OTP. Please try again." },
          { status: 400 }
        );
      }

      const { storeName, email, password, slug } = rest;
      const hashedPassword = await bcrypt.hash(password, 12);

      const merchant = await prisma.merchant.create({
        data: {
          storeName,
          email,
          password: hashedPassword,
          slug,
          phone,
          isVerified: true,
        },
      });

      await prisma.pendingOTP.delete({ where: { phone } });

      return NextResponse.json(
        { message: "Account created successfully", merchantId: merchant.id },
        { status: 201 }
      );
    }

    if (purpose === "change-phone") {
      // Verify OTP from PendingOTP table
      const pendingOtp = await prisma.pendingOTP.findUnique({
        where: { phone },
      });

      if (!pendingOtp) {
        return NextResponse.json(
          { error: "OTP not found. Please request a new one." },
          { status: 400 }
        );
      }

      if (new Date() > pendingOtp.otpExpiry) {
        await prisma.pendingOTP.delete({ where: { phone } });
        return NextResponse.json(
          { error: "OTP has expired. Please request a new one." },
          { status: 400 }
        );
      }

      if (pendingOtp.otp !== otp) {
        return NextResponse.json(
          { error: "Invalid OTP. Please try again." },
          { status: 400 }
        );
      }

      await prisma.pendingOTP.delete({ where: { phone } });
      return NextResponse.json({ message: "OTP verified successfully" });
    }

    // change-password — verify from merchant record
    const merchant = await prisma.merchant.findUnique({
      where: { phone },
    });

    if (!merchant) {
      return NextResponse.json(
        { error: "Account not found" },
        { status: 404 }
      );
    }

    if (!merchant.otp || !merchant.otpExpiry) {
      return NextResponse.json(
        { error: "No OTP found. Please request a new one." },
        { status: 400 }
      );
    }

    if (new Date() > merchant.otpExpiry) {
      return NextResponse.json(
        { error: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (merchant.otp !== otp) {
      return NextResponse.json(
        { error: "Invalid OTP. Please try again." },
        { status: 400 }
      );
    }

    await prisma.merchant.update({
      where: { phone },
      data: { otp: null, otpExpiry: null },
    });

    return NextResponse.json({ message: "OTP verified successfully" });
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}