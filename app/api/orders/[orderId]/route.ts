import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendWhatsApp } from "@/lib/twilio";
import { sendTelegram } from "@/lib/telegram";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderId } = await params;
    const { status } = await req.json();

    const validStatuses = ["NEW", "PREPARING", "COMPLETED", "CANCELLED"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { merchant: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.merchantId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    // Send WhatsApp to buyer based on status
    const ref = order.reference || `#${order.id.slice(-8).toUpperCase()}`;
    let buyerMessage = "";

    if (status === "PREPARING") {
      buyerMessage =
        `👨‍🍳 *Order Update!*\n\n` +
        `Hi ${order.customerName}! Your order *${ref}* at *${order.merchant.storeName}* is now being prepared.\n\n` +
        `💰 Total: SGD ${order.totalAmount.toFixed(2)}\n\n` +
        `We'll notify you once it's completed! 🙏`;
    } else if (status === "COMPLETED") {
      buyerMessage =
        `✅ *Order Completed!*\n\n` +
        `Hi ${order.customerName}! Your order *${ref}* at *${order.merchant.storeName}* is now completed.\n\n` +
        `💰 Total: SGD ${order.totalAmount.toFixed(2)}\n\n` +
        `Thank you for your order! Hope to see you again soon! 😊`;
    } else if (status === "CANCELLED") {
      buyerMessage =
        `❌ *Order Cancelled*\n\n` +
        `Hi ${order.customerName}! Unfortunately your order *${ref}* at *${order.merchant.storeName}* has been cancelled.\n\n` +
        `Please contact the merchant for more information.`;
    }

    if (buyerMessage) {
      await sendWhatsApp(order.customerPhone, buyerMessage);
    }

    // Send Telegram to buyer
    if (order.buyerTelegramId && buyerMessage) {
      await sendTelegram(order.buyerTelegramId, buyerMessage);
    }

    return NextResponse.json({ order: updated }, { status: 200 });
  } catch (error) {
    console.error("Update order error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}