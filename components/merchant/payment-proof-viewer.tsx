"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Eye, X } from "lucide-react";

export function PaymentProofViewer({ proofUrl }: { proofUrl: string | null }) {
  const [open, setOpen] = useState(false);

  if (!proofUrl) {
    return <span className="text-xs text-slate-400">No proof uploaded</span>;
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-slate-600"
      >
        <Eye className="w-3 h-3" />
        View Proof
      </Button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800">Payment Screenshot</h3>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <img
              src={proofUrl}
              alt="Payment proof"
              className="w-full max-h-[70vh] object-contain rounded-xl border border-slate-100"
            />
          </div>
        </div>
      )}
    </>
  );
}