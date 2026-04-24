import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error("Webhook signature verification failed:", error);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;
    const { merchantId, customerName, customerPhone, items } =
      paymentIntent.metadata;

    const parsedItems = JSON.parse(items);

    try {
      // Create order
      const order = await prisma.order.create({
        data: {
          merchantId,
          customerName,
          customerPhone,
          totalAmount: paymentIntent.amount / 100,
          status: "NEW",
          paymentProofUrl: null,
          items: {
            create: parsedItems.map((item: any) => ({
              productId: item.id,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: { items: { include: { product: true } } },
      });

      // Decrease stock
      for (const item of parsedItems) {
        await prisma.product.update({
          where: { id: item.id },
          data: { stock: { decrement: item.quantity } },
        });
      }

      console.log("Order created from Stripe webhook:", order.id);
    } catch (error) {
      console.error("Error creating order from webhook:", error);
    }
  }

  return NextResponse.json({ received: true });
}