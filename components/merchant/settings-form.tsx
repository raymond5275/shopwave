"use client";

import { useState } from "react";
import { TelegramConnectButton } from "./telegram-connect-button";
import { ChangePasswordSection } from "./change-password-section";
import { ChangePhoneSection } from "./change-phone-section";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Upload,
  X,
  CheckCircle2,
  Store,
  QrCode,
  Link,
} from "lucide-react";

interface SettingsFormProps {
  initialData: {
    storeName: string;
    description: string;
    logoUrl: string;
    qrCodeUrl: string;
    slug: string;
    whatsappNumber: string;
    phone: string;
  };
}
export function SettingsForm({ initialData }: SettingsFormProps) {
  const [formData, setFormData] = useState({
    storeName: initialData.storeName,
    description: initialData.description,
    logoUrl: initialData.logoUrl,
    qrCodeUrl: initialData.qrCodeUrl,
    whatsappNumber: initialData.whatsappNumber,
  });

  const [logoPreview, setLogoPreview] = useState(initialData.logoUrl);
  const [qrPreview, setQrPreview] = useState(initialData.qrCodeUrl);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "logo" | "qr"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    type === "logo" ? setUploadingLogo(true) : setUploadingQr(true);
    setError("");

    try {
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadFormData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }

      if (type === "logo") {
        setFormData((prev) => ({ ...prev, logoUrl: data.imageUrl }));
        setLogoPreview(data.imageUrl);
      } else {
        setFormData((prev) => ({ ...prev, qrCodeUrl: data.imageUrl }));
        setQrPreview(data.imageUrl);
      }
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      type === "logo" ? setUploadingLogo(false) : setUploadingQr(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.storeName) {
      setError("Store name is required.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/merchant/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      setSuccess("Store settings saved successfully!");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Store Settings</h1>
        <p className="text-slate-500 text-sm mt-1">
          Manage your store information and payment details
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Store Info */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Store className="w-5 h-5 text-orange-500" />
            <h2 className="font-bold text-slate-800">Store Information</h2>
          </div>

          <div className="bg-slate-50 rounded-xl px-4 py-3 flex items-center gap-2">
            <Link className="w-4 h-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-400">Your store URL</p>
              <p className="text-sm font-medium text-orange-500">
                localhost:3000/store/{initialData.slug}
              </p>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="storeName" className="text-slate-700">
              Store Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="storeName"
              name="storeName"
              placeholder="e.g. Amirah's Bakery"
              value={formData.storeName}
              onChange={handleChange}
              disabled={loading}
              className="h-11"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="description" className="text-slate-700">
              Store Description
            </Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Tell customers about your store..."
              value={formData.description}
              onChange={handleChange}
              disabled={loading}
              rows={3}
              className="resize-none"
            />
          </div>

          {/* Logo Upload */}
          <div className="space-y-2">
            <Label className="text-slate-700">Store Logo</Label>
            {logoPreview ? (
              <div className="flex items-center gap-4">
                <img
                  src={logoPreview}
                  alt="Store logo"
                  className="w-20 h-20 rounded-xl object-cover border border-slate-100"
                />
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLogoPreview("");
                      setFormData((prev) => ({ ...prev, logoUrl: "" }));
                    }}
                    className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600"
                  >
                    <X className="w-3.5 h-3.5" />
                    Remove logo
                  </button>
                  <label className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Change logo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleImageUpload(e, "logo")}
                      className="hidden"
                      disabled={uploadingLogo || loading}
                    />
                  </label>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-orange-300 hover:bg-orange-50 transition">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleImageUpload(e, "logo")}
                  className="hidden"
                  disabled={uploadingLogo || loading}
                />
                {uploadingLogo ? (
                  <span className="flex flex-col items-center gap-2 text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin text-orange-400" />
                    <span className="text-sm">Uploading...</span>
                  </span>
                ) : (
                  <span className="flex flex-col items-center gap-2 text-slate-400">
                    <Upload className="w-6 h-6" />
                    <span className="text-sm">Upload store logo</span>
                    <span className="text-xs">JPG, PNG, WebP — max 2MB</span>
                  </span>
                )}
              </label>
            )}
          </div>
        </div>

        {/* PayNow QR */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <QrCode className="w-5 h-5 text-orange-500" />
            <h2 className="font-bold text-slate-800">PayNow QR Code</h2>
          </div>
          <p className="text-sm text-slate-500">
            Upload your PayNow QR code so customers can scan and pay during checkout.
          </p>
          {qrPreview ? (
            <div className="flex flex-col items-center gap-3">
              <img
                src={qrPreview}
                alt="PayNow QR"
                className="w-52 h-52 object-contain border border-slate-100 rounded-xl p-2"
              />
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setQrPreview("");
                    setFormData((prev) => ({ ...prev, qrCodeUrl: "" }));
                  }}
                  className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove QR
                </button>
                <label className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Change QR
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleImageUpload(e, "qr")}
                    className="hidden"
                    disabled={uploadingQr || loading}
                  />
                </label>
              </div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center h-36 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-orange-300 hover:bg-orange-50 transition">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleImageUpload(e, "qr")}
                className="hidden"
                disabled={uploadingQr || loading}
              />
              {uploadingQr ? (
                <span className="flex flex-col items-center gap-2 text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin text-orange-400" />
                  <span className="text-sm">Uploading...</span>
                </span>
              ) : (
                <span className="flex flex-col items-center gap-2 text-slate-400">
                  <QrCode className="w-6 h-6" />
                  <span className="text-sm">Upload PayNow QR code</span>
                  <span className="text-xs">JPG, PNG, WebP — max 2MB</span>
                </span>
              )}
            </label>
          )}
        </div>

        {/* Telegram Connect */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <MessageCircle className="w-5 h-5 text-blue-500" />
            <h2 className="font-bold text-slate-800">Telegram Notifications</h2>
          </div>
          <p className="text-sm text-slate-500">
            Connect your Telegram account to receive instant order notifications.
          </p>
          <TelegramConnectButton />
        </div>

        {/* Change Password */}
        <ChangePasswordSection />

        {/* Change Phone */}
        <ChangePhoneSection currentPhone={initialData.phone} />

        {/* Error & Success */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-600 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {success}
          </div>
        )}

      
        {/* Save Button */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <Button
            type="submit"
            disabled={loading || uploadingLogo || uploadingQr}
            className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-base"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </span>
            ) : (
              "Save Settings"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}