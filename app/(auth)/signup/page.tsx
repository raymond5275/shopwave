"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Eye, EyeOff, Loader2, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Step = "details" | "otp";

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("details");

  const [formData, setFormData] = useState({
    storeName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const generateSlug = (storeName: string) =>
    storeName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const { storeName, email, phone, password, confirmPassword } = formData;

    if (!storeName || !email || !phone || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Validate phone format
    if (formData.phone.length !== 8) {
      setError("Please enter a valid 8-digit Singapore phone number.");
      return;
    }

    setSendingOtp(true);

    try {
      // Check email not taken
      const emailCheck = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkOnly: true, email, storeName }),
      });

      const emailData = await emailCheck.json();
      if (!emailCheck.ok) {
        setError(emailData.error);
        return;
      }

      // Send OTP
      const fullPhone = `+65${formData.phone}`;
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: fullPhone, purpose: "signup" }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to send OTP.");
        return;
      }

      setStep("otp");
      setSuccess(`OTP sent to ${phone}. Valid for 5 minutes.`);

      // Show OTP in dev mode
      if (data.otp) {
        setSuccess(`OTP sent! (Dev mode: ${data.otp})`);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!otp || otp.length !== 4) {
      setError("Please enter the 4-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: `+65${formData.phone}`,
          otp,
          purpose: "signup",
          storeName: formData.storeName,
          email: formData.email,
          password: formData.password,
          slug: generateSlug(formData.storeName),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Invalid OTP.");
        return;
      }

      setSuccess("Account created! Redirecting to login...");
      setTimeout(() => router.push("/login"), 2000);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 bg-orange-500 rounded-lg flex items-center justify-center">
            <ShoppingBag className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-2xl text-slate-800">Shopwave</span>
        </div>

        <Card className="shadow-sm border border-slate-200">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-bold text-slate-800">
              {step === "details" ? "Create your store" : "Verify your phone"}
            </CardTitle>
            <CardDescription className="text-slate-500">
              {step === "details"
                ? "Free to start. No credit card required."
                : `Enter the 4-digit code sent to ${formData.phone}`}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-4">

            {/* Step 1 — Details */}
            {step === "details" && (
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="storeName" className="text-slate-700">Store Name</Label>
                  <Input
                    id="storeName"
                    name="storeName"
                    placeholder="e.g. Amirah's Bakery"
                    value={formData.storeName}
                    onChange={handleChange}
                    disabled={sendingOtp}
                    className="h-11"
                  />
                  {formData.storeName && (
                    <p className="text-xs text-slate-400">
                      Store URL:{" "}
                      <span className="text-orange-500 font-medium">
                        shopwave.com/store/{generateSlug(formData.storeName)}
                      </span>
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="email" className="text-slate-700">Email Address</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={sendingOtp}
                    className="h-11"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="phone" className="text-slate-700">Phone Number</Label>
                  <div className="flex">
                    <div className="flex items-center px-3 bg-slate-100 border border-r-0 border-slate-200 rounded-l-lg text-slate-600 text-sm font-medium whitespace-nowrap h-11">
                      🇸🇬 +65
                    </div>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="12345678"
                      value={formData.phone}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "").slice(0, 8);
                        setFormData({ ...formData, phone: digits });
                        setError("");
                      }}
                      disabled={sendingOtp}
                      className="h-11 rounded-l-none border-l-0"
                      maxLength={8}
                    />
                  </div>
                  <p className="text-xs text-slate-400">Enter 8-digit Singapore number</p>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="password" className="text-slate-700">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Min. 6 characters"
                      value={formData.password}
                      onChange={handleChange}
                      disabled={sendingOtp}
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
                  <Label htmlFor="confirmPassword" className="text-slate-700">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      placeholder="Re-enter your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      disabled={sendingOtp}
                      className="h-11 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={sendingOtp}
                  className="w-full h-11 bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                >
                  {sendingOtp ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending OTP...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Send Verification Code
                    </span>
                  )}
                </Button>

                <p className="text-center text-sm text-slate-500">
                  Already have an account?{" "}
                  <Link href="/login" className="text-orange-500 font-medium hover:underline">
                    Log in
                  </Link>
                </p>
              </form>
            )}

            {/* Step 2 — OTP */}
            {step === "otp" && (
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                {success && (
                  <div className="bg-green-50 border border-green-200 text-green-600 text-sm rounded-lg px-4 py-3">
                    {success}
                  </div>
                )}

                <div className="space-y-1">
                  <Label htmlFor="otp" className="text-slate-700">4-Digit OTP</Label>
                  <Input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="Enter 4-digit code"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, ""));
                      setError("");
                    }}
                    disabled={loading}
                    className="h-11 text-center text-2xl font-bold tracking-widest"
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying...
                    </span>
                  ) : (
                    "Verify & Create Account"
                  )}
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    setStep("details");
                    setOtp("");
                    setError("");
                    setSuccess("");
                  }}
                  className="w-full text-sm text-slate-500 hover:text-slate-700"
                >
                  ← Back to details
                </button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}