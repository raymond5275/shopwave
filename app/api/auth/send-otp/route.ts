import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOTP, getOTPExpiry, sendOTPSMS } from "@/lib/otp";

export async function POST(req: Request) {
  try {
    const { phone, purpose } = await req.json();

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 }
      );
    }

    const otp = generateOTP();
    const otpExpiry = getOTPExpiry();

    if (purpose === "signup") {
      // Check phone not already registered
      const existing = await prisma.merchant.findUnique({
        where: { phone },
      });
      if (existing) {
        return NextResponse.json(
          { error: "Phone number already registered" },
          { status: 400 }
        );
      }

      // Store OTP in PendingOTP table
      await prisma.pendingOTP.upsert({
        where: { phone },
        update: { otp, otpExpiry },
        create: { phone, otp, otpExpiry },
      });

    } else if (purpose === "change-phone") {
      // For change-phone, send OTP to the NEW number
      // Store temporarily in PendingOTP table
      await prisma.pendingOTP.upsert({
        where: { phone },
        update: { otp, otpExpiry },
        create: { phone, otp, otpExpiry },
      });

    } else {
      // change-password — find merchant by existing phone
      const merchant = await prisma.merchant.findUnique({
        where: { phone },
      });

      if (!merchant) {
        return NextResponse.json(
          { error: "No account found with this phone number" },
          { status: 404 }
        );
      }

      await prisma.merchant.update({
        where: { phone },
        data: { otp, otpExpiry },
      });
    }

    // Send OTP via SMS
    const sent = await sendOTPSMS(phone, otp);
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
    console.error("Send OTP error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}