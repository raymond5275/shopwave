import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/merchant/product-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const session = await getServerSession(authOptions);
  const { productId } = await params;

  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product || product.merchantId !== session!.user.id) {
    notFound();
  }

  return (
    <ProductForm
      productId={product.id}
      initialData={{
        name: product.name,
        description: product.description || "",
        category: product.category || "",
        price: product.price.toString(),
        stock: product.stock.toString(),
        imageUrl: product.imageUrl || "",
      }}
    />
  );
}