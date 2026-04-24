"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

export function MerchantActions({
  merchantId,
  isActive,
}: {
  merchantId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const handleAction = async (action: string, password?: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/merchants/${merchantId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, newPassword: password }),
      });

      if (res.ok) {
        router.refresh();
        setShowReset(false);
        setNewPassword("");
      } else {
        alert("Action failed. Please try again.");
      }
    } catch {
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setShowReset(!showReset)}
          className="border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-100 text-xs"
        >
          Reset Password
        </Button>
       <Button
            size="sm"
            onClick={() => handleAction(isActive ? "suspend" : "activate")}
            disabled={loading}
            className={isActive
              ? "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 hover:border-red-300 text-xs"
              : "bg-green-50 hover:bg-green-100 text-green-600 border border-green-200 hover:border-green-300 text-xs"
            }
            variant="outline"
          >
            {loading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : isActive ? "Suspend" : "Activate"}
          </Button>
      </div>

      {showReset && (
        <div className="flex items-center gap-2">
          <Input
            type="text"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="h-8 text-sm bg-slate-100 border-slate-200 text-slate-800 w-36"
          />
          <Button
            size="sm"
            onClick={() => handleAction("reset-password", newPassword)}
            disabled={loading || !newPassword}
            className="bg-orange-500 hover:bg-orange-600 text-slate-800 text-xs h-8"
          >
            Save
          </Button>
        </div>
      )}
    </div>
  );
}