import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID!,
  process.env.TWILIO_AUTH_TOKEN!
);

export function generateOTP(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export function getOTPExpiry(): Date {
  const expiry = new Date();
  expiry.setMinutes(expiry.getMinutes() + 5);
  return expiry;
}

export async function sendOTPSMS(phone: string, otp: string): Promise<boolean> {
  try {
    await client.messages.create({
      from: process.env.TWILIO_PHONE_NUMBER!,
      to: phone,
      body: `Your Shopwave verification code is: ${otp}. Valid for 5 minutes. Do not share this code.`,
    });
    return true;
  } catch (error) {
    console.error("SMS send error:", error);
    return false;
  }
}