"use client";

import { CheckoutForm } from "./checkout-form";

interface CheckoutWrapperProps {
  merchantId: string;
  merchantName: string;
  slug: string;
  qrCodeUrl: string | null;
}

export function CheckoutWrapper({
  merchantId,
  merchantName,
  slug,
  qrCodeUrl,
}: CheckoutWrapperProps) {
  return (
    <CheckoutForm
      merchantId={merchantId}
      merchantName={merchantName}
      slug={slug}
      qrCodeUrl={qrCodeUrl}
    />
  );
}