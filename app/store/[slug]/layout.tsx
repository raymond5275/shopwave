import { prisma } from "@/lib/prisma";
import { CartProvider } from "@/components/store/cart-context";

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <CartProvider slug={slug}>
      {children}
    </CartProvider>
  );
}