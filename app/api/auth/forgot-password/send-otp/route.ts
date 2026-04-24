import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOTP, getOTPExpiry, sendOTPSMS } from "@/lib/otp";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    const merchant = await prisma.merchant.findUnique({ where: { email } });

    if (!merchant) {
      return NextResponse.json(
        { error: "No account found with this email" },
        { status: 404 }
      );
    }

    if (!merchant.phone) {
      return NextResponse.json(
        { error: "No phone number registered. Please contact support." },
        { status: 400 }
      );
    }

    const otp = generateOTP();
    const otpExpiry = getOTPExpiry();

    await prisma.merchant.update({
      where: { email },
      data: { otp, otpExpiry },
    });

    const sent = await sendOTPSMS(merchant.phone, otp);
    if (!sent) {
      return NextResponse.json(
        { error: "Failed to send OTP. Please try again." },
        { status: 500 }
      );
    }

    // Mask phone number for display e.g. +65****4389
    const maskedPhone = merchant.phone.slice(0, 3) +
      "****" +
      merchant.phone.slice(-4);

    return NextResponse.json({
      message: "OTP sent successfully",
      maskedPhone,
      // OTP hidden - sent via SMS only
    });
  } catch (error) {
    console.error("Forgot password send OTP error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}