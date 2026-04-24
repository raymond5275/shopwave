import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SettingsForm } from "@/components/merchant/settings-form";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);

  const merchant = await prisma.merchant.findUnique({
    where: { id: session!.user.id },
  });

  return (
    <SettingsForm
      initialData={{
        storeName: merchant?.storeName || "",
        description: merchant?.description || "",
        logoUrl: merchant?.logoUrl || "",
        qrCodeUrl: merchant?.qrCodeUrl || "",
        slug: merchant?.slug || "",
        whatsappNumber: merchant?.whatsappNumber || "",
        phone: merchant?.phone || "",
      }}
    />
  );
}