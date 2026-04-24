import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOTP, getOTPExpiry, sendOTPSMS } from "@/lib/otp";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    console.log("Admin login attempt:", email);

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const admin = await prisma.admin.findUnique({ where: { email } });
    
    console.log("Admin found:", admin ? "yes" : "no");
    console.log("Admin active:", admin?.isActive);

    if (!admin || !admin.isActive) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    console.log("Stored hash:", admin.password);
    
    const isValid = await bcrypt.compare(password, admin.password);
    
    console.log("Password valid:", isValid);

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const otp = generateOTP();
    const otpExpiry = getOTPExpiry();

    await prisma.admin.update({
      where: { email },
      data: { otp, otpExpiry },
    });

    const sent = await sendOTPSMS(admin.phone, otp);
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
    console.error("Admin send OTP error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}