"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export function CreateAdminForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "ADMIN",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      setSuccess("Admin created successfully!");
      setFormData({ name: "", email: "", phone: "", password: "", role: "ADMIN" });
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label className="text-slate-600">Full Name</Label>
          <Input
            name="name"
            placeholder="Admin Name"
            value={formData.name}
            onChange={handleChange}
            className="bg-slate-100 border-slate-200 text-slate-800 h-10"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-slate-600">Email</Label>
          <Input
            name="email"
            type="email"
            placeholder="admin@shopwave.com"
            value={formData.email}
            onChange={handleChange}
            className="bg-slate-100 border-slate-200 text-slate-800 h-10"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-slate-600">Phone</Label>
          <Input
            name="phone"
            placeholder="+6512345678"
            value={formData.phone}
            onChange={handleChange}
            className="bg-slate-100 border-slate-200 text-slate-800 h-10"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-slate-600">Password</Label>
          <Input
            name="password"
            type="text"
            placeholder="Temporary password"
            value={formData.password}
            onChange={handleChange}
            className="bg-slate-100 border-slate-200 text-slate-800 h-10"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-slate-600">Role</Label>
        <select
          name="role"
          value={formData.role}
          onChange={handleChange}
          className="w-full h-10 px-3 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 text-sm"
        >
          <option value="ADMIN">Admin</option>
          <option value="SUPER_ADMIN">Super Admin</option>
        </select>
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

      <Button
        type="submit"
        disabled={loading}
        className="bg-orange-500 hover:bg-orange-600 text-white"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Creating...
          </span>
        ) : "Create Admin"}
      </Button>
    </form>
  );
}