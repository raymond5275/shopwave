import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateOTP, getOTPExpiry, sendOTPSMS } from "@/lib/otp";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const merchant = await prisma.merchant.findUnique({
      where: { id: session.user.id },
    });

    if (!merchant) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (!merchant.phone) {
      return NextResponse.json(
        { error: "No phone number registered. Please add a phone number in settings first." },
        { status: 400 }
      );
    }

    const otp = generateOTP();
    const otpExpiry = getOTPExpiry();

    await prisma.merchant.update({
      where: { id: session.user.id },
      data: { otp, otpExpiry },
    });

    const sent = await sendOTPSMS(merchant.phone, otp);
    if (!sent) {
      return NextResponse.json(
        { error: "Failed to send OTP. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "OTP sent successfully",
      // OTP hidden - sent via SMS only
    });
  } catch (error) {
    console.error("Change password send OTP error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}