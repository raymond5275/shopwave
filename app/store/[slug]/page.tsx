import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { StoreFront } from "@/components/store/storefront";

export default async function StorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const merchant = await prisma.merchant.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isAvailable: true },
        orderBy: { category: "asc" },
    },
    },
  });

  if (!merchant || !merchant.isActive) {
    notFound();
  }

  return <StoreFront merchant={merchant} />;
}