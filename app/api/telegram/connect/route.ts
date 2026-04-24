import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const botUsername = process.env.TELEGRAM_BOT_USERNAME!;
    const merchantId = session.user.id;
    const connectUrl = `https://t.me/${botUsername}?start=merchant_${merchantId}`;

    return NextResponse.json({ connectUrl });
  } catch (error) {
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}