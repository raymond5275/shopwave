"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Lock, Eye, EyeOff } from "lucide-react";

export function ChangePasswordSection() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"form" | "otp">("form");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSendOTP = async () => {
  setError("");

  if (!newPassword || newPassword.length < 6) {
    setError("Password must be at least 6 characters.");
    return;
  }

  if (newPassword !== confirmPassword) {
    setError("Passwords do not match.");
    return;
  }

  setLoading(true);

  try {
    const res = await fetch("/api/auth/change-password/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Failed to send OTP.");
      return;
    }

    setStep("otp");
    setSuccess(`OTP sent to your registered phone.${data.otp ? ` (Dev: ${data.otp})` : ""}`);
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

  setLoading(true);

  try {
    // Verify OTP using merchant session
    const verifyRes = await fetch("/api/auth/change-password/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otp, newPassword }),
    });

    const verifyData = await verifyRes.json();
    if (!verifyRes.ok) {
      setError(verifyData.error || "Invalid OTP.");
      return;
    }

    setSuccess("Password changed successfully!");
    setOpen(false);
    setStep("form");
    setNewPassword("");
    setConfirmPassword("");
    setOtp("");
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
          <Lock className="w-5 h-5 text-orange-500" />
          <h2 className="font-bold text-slate-800">Change Password</h2>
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
                <Label className="text-slate-700">New Password</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-11 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-slate-700">Confirm New Password</Label>
                <Input
                  type="password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-11"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                  {error}
                </div>
              )}

              <Button
                type="button"
                onClick={handleSendOTP}
                disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending OTP...
                  </span>
                ) : (
                  "Send OTP to verify"
                )}
              </Button>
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
                  "Verify & Change Password"
                )}
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}