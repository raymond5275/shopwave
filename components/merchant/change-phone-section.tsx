"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Phone } from "lucide-react";

export function ChangePhoneSection({ currentPhone }: { currentPhone: string }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"form" | "otp">("form");
  const [newPhone, setNewPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  const handleSendOTP = async () => {
  setError("");

  if (newPhone.length !== 8) {
    setError("Please enter a valid 8-digit Singapore phone number.");
    return;
  }

  const fullPhone = `+65${newPhone}`;
  setLoading(true);

  try {
    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: fullPhone, purpose: "change-phone" }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Failed to send OTP.");
      return;
    }

    setStep("otp");
    setSuccess(`OTP sent to +65${newPhone}.${data.otp ? ` (Dev: ${data.otp})` : ""}`);
  } catch {
    setError("Network error. Please try again.");
  } finally {
    setLoading(false);
  }
};

  const handleVerifyAndChange = async () => {
  setError("");

  if (!otp || otp.length !== 4) {
    setError("Please enter the 4-digit OTP.");
    return;
  }

  const fullPhone = `+65${newPhone}`;
  setLoading(true);

  try {
    // Verify OTP
    const verifyRes = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: fullPhone,
        otp,
        purpose: "change-phone",
      }),
    });

    const verifyData = await verifyRes.json();
    if (!verifyRes.ok) {
      setError(verifyData.error || "Invalid OTP.");
      return;
    }

    // Update phone
    const changeRes = await fetch("/api/auth/change-phone", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPhone: fullPhone }),
    });

    const changeData = await changeRes.json();
    if (!changeRes.ok) {
      setError(changeData.error || "Failed to update phone.");
      return;
    }

    setSuccess("Phone number updated successfully!");
    setOpen(false);
    setStep("form");
    setNewPhone("");
    setOtp("");
    router.refresh();
  } catch {
    setError("Network error. Please try again.");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Phone className="w-5 h-5 text-orange-500" />
          <div>
            <h2 className="font-bold text-slate-800">Phone Number</h2>
            <p className="text-xs text-slate-400">{currentPhone || "Not set"}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setOpen(!open);
            setStep("form");
            setError("");
            setSuccess("");
          }}
        >
          {open ? "Cancel" : "Change"}
        </Button>
      </div>

      {open && (
        <div className="space-y-4">
          {step === "form" && (
            <>
              <div className="space-y-1">
                  <Label className="text-slate-700">New Phone Number</Label>
                <div className="flex gap-2">
                  <div className="flex items-center px-3 bg-slate-100 border border-r-0 border-slate-200 rounded-l-lg text-slate-600 text-sm font-medium whitespace-nowrap h-11">
                    🇸🇬 +65
                  </div>
                  <Input
                    type="tel"
                    placeholder="12345678"
                    value={newPhone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 8);
                      setNewPhone(digits);
                    }}
                    className="h-11 rounded-l-none border-l-0 flex-1"
                    maxLength={8}
                  />
                  <Button
                    type="button"
                    onClick={handleSendOTP}
                    disabled={loading}
                    className="h-11 bg-orange-500 hover:bg-orange-600 text-white whitespace-nowrap"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : "Send OTP"}
                  </Button>
                </div>
                <p className="text-xs text-slate-400">Enter 8-digit Singapore number</p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                  {error}
                </div>
              )}
            </>
          )}

          {step === "otp" && (
            <>
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-600 text-sm rounded-lg px-4 py-3">
                  {success}
                </div>
              )}

              <div className="space-y-1">
                <Label className="text-slate-700">Enter OTP</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="4-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="h-11 text-center text-2xl font-bold tracking-widest"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                  {error}
                </div>
              )}

              <Button
                type="button"
                onClick={handleVerifyAndChange}
                disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying...
                  </span>
                ) : (
                  "Verify & Update Phone"
                )}
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}