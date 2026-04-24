import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendTelegram } from "@/lib/telegram";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const message = body.message;

    if (!message) {
      return NextResponse.json({ ok: true });
    }

    const chatId = message.chat.id.toString();
    const text = message.text || "";
    const firstName = message.from?.first_name || "there";

    // Handle /start command
    if (text.startsWith("/start")) {
      const parts = text.split(" ");
      const payload = parts[1]; // e.g. "merchant_abc123" or "buyer"

      if (payload?.startsWith("merchant_")) {
        // Merchant connecting their account
        const merchantId = payload.replace("merchant_", "");

        const merchant = await prisma.merchant.findUnique({
          where: { id: merchantId },
        });

        if (merchant) {
          await prisma.merchant.update({
            where: { id: merchantId },
            data: { telegramChatId: chatId },
          });

          await sendTelegram(
            chatId,
            `✅ *Connected!*\n\nHi ${firstName}! Your Shopwave store *${merchant.storeName}* is now connected to Telegram.\n\nYou'll receive order notifications here. 🎉`
          );
        } else {
          await sendTelegram(
            chatId,
            `❌ Invalid link. Please go to your Shopwave dashboard settings and try again.`
          );
        }
      } else if (payload?.startsWith("order_")) {
        // Buyer connecting for order updates
        const orderId = payload.replace("order_", "");

        const order = await prisma.order.findUnique({
          where: { id: orderId },
          include: { merchant: true },
        });

        if (order) {
          await prisma.order.update({
            where: { id: orderId },
            data: { buyerTelegramId: chatId },
          });

          await sendTelegram(
            chatId,
            `✅ *Connected!*\n\nHi ${firstName}! You'll now receive updates for your order *${order.reference}* at *${order.merchant.storeName}* here. 🎉`
          );
        } else {
          await sendTelegram(
            chatId,
            `❌ Order not found. Please check your order confirmation page.`
          );
        }
      } else {
        // Generic /start
        await sendTelegram(
          chatId,
          `👋 *Welcome to Shopwave!*\n\nThis bot sends order notifications for Shopwave stores.\n\nIf you're a merchant, connect via your dashboard Settings page.\n\nIf you're a customer, connect via your order confirmation page.`
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram webhook error:", error);
    return NextResponse.json({ ok: true });
  }
}