import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { CheckoutWrapper } from "@/components/store/checkout-wrapper";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const merchant = await prisma.merchant.findUnique({
    where: { slug },
  });

  if (!merchant || !merchant.isActive) {
    notFound();
  }

  return (
    <CheckoutWrapper
      merchantId={merchant.id}
      merchantName={merchant.storeName}
      slug={slug}
      qrCodeUrl={merchant.qrCodeUrl}
    />
  );
}