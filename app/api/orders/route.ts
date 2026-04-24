import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendWhatsApp } from "@/lib/twilio";
import { sendTelegram } from "@/lib/telegram";

function generateReference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "SW-";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function POST(req: Request) {
  try {
    const {
      merchantId,
      customerName,
      customerPhone,
      items,
      totalAmount,
      reference: clientReference,
    } = await req.json();

    if (!merchantId || !customerName || !customerPhone || !items?.length) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    const productIds = items.map((i: any) => i.id);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, merchantId },
    });

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: "Some products are invalid" },
        { status: 400 }
      );
    }

    const orderReference = clientReference || generateReference();

    const order = await prisma.order.create({
      data: {
        merchantId,
        customerName,
        customerPhone,
        totalAmount,
        reference: orderReference,
        status: "NEW",
        items: {
          create: items.map((item: any) => ({
            productId: item.id,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: {
        items: { include: { product: true } },
        merchant: true,
      },
    });

    // Decrease stock
    for (const item of items) {
      await prisma.product.update({
        where: { id: item.id },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Build item list
    const itemList = order.items
      .map((i) => `  - ${i.product.name} x${i.quantity} (SGD ${(i.price * i.quantity).toFixed(2)})`)
      .join("\n");

    // Send WhatsApp to merchant
    if (order.merchant.whatsappNumber) {
      const merchantMessage =
        `🛍️ *New Order Received!*\n\n` +
        `📋 Reference: *${orderReference}*\n` +
        `👤 Customer: ${customerName}\n` +
        `📞 Phone: ${customerPhone}\n\n` +
        `*Items Ordered:*\n${itemList}\n\n` +
        `💰 Total: *SGD ${totalAmount.toFixed(2)}*\n\n` +
        `Please check your bank account for the PayNow transfer with reference *${orderReference}*.`;

      await sendWhatsApp(order.merchant.whatsappNumber, merchantMessage);
    }

    // Send Telegram to merchant
    if (order.merchant.telegramChatId) {
      const merchantTelegramMessage =
        `🛍️ *New Order Received!*\n\n` +
        `📋 Reference: *${orderReference}*\n` +
        `👤 Customer: ${customerName}\n` +
        `📞 Phone: ${customerPhone}\n\n` +
        `*Items:*\n${itemList}\n\n` +
        `💰 Total: *SGD ${totalAmount.toFixed(2)}*\n\n` +
        `Please check your bank for PayNow transfer with reference *${orderReference}*.`;

      await sendTelegram(order.merchant.telegramChatId, merchantTelegramMessage);
    }

    // Send WhatsApp to buyer
    const buyerMessage =
      `✅ *Order Received!*\n\n` +
      `Hi ${customerName}! Your order at *${order.merchant.storeName}* has been received.\n\n` +
      `📋 Reference: *${orderReference}*\n` +
      `💰 Total: *SGD ${totalAmount.toFixed(2)}*\n\n` +
      `*Items:*\n${itemList}\n\n` +
      `We will notify you when your order is being prepared. Thank you! 🙏`;

    await sendWhatsApp(customerPhone, buyerMessage);

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}