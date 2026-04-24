"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Pencil, X } from "lucide-react";

interface EditMerchantFormProps {
  merchant: {
    id: string;
    storeName: string;
    email: string;
    phone: string | null;
  };
}

export function EditMerchantForm({ merchant }: EditMerchantFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    storeName: merchant.storeName,
    email: merchant.email,
    phone: merchant.phone?.replace("+65", "") || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/merchants/${merchant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "edit-contact",
          storeName: formData.storeName,
          email: formData.email,
          phone: formData.phone ? `+65${formData.phone}` : null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      setSuccess("Merchant updated successfully!");
      setTimeout(() => {
        setOpen(false);
        setSuccess("");
        router.refresh();
      }, 1500);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => setOpen(true)}
        className="border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-100 flex items-center gap-1.5 text-xs"
      >
        <Pencil className="w-3 h-3" />
        Edit
      </Button>

      {open && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-800 text-lg">Edit Merchant</h3>
              <button
                onClick={() => { setOpen(false); setError(""); setSuccess(""); }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <Label className="text-slate-600">Store Name</Label>
                <Input
                  name="storeName"
                  value={formData.storeName}
                  onChange={handleChange}
                  className="bg-slate-100 border-slate-200 text-slate-800 h-10"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-slate-600">Email</Label>
                <Input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="bg-slate-100 border-slate-200 text-slate-800 h-10"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-slate-600">Phone Number</Label>
                <div className="flex">
                  <div className="flex items-center px-3 bg-slate-100 border border-r-0 border-slate-200 rounded-l-lg text-slate-600 text-sm font-medium whitespace-nowrap h-10">
                    SG +65
                  </div>
                  <Input
                    name="phone"
                    type="tel"
                    placeholder="12345678"
                    value={formData.phone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 8);
                      setFormData({ ...formData, phone: digits });
                    }}
                    maxLength={8}
                    className="bg-slate-100 border-slate-200 text-slate-800 h-10 rounded-l-none border-l-0"
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-green-50 border border-green-200 text-green-600 text-sm rounded-lg px-4 py-3">
                  {success}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="flex-1 border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-orange-400 hover:bg-orange-500 text-white"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </span>
                  ) : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}