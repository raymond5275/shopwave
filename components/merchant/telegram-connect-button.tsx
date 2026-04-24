"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { MessageCircle, CheckCircle2, Loader2 } from "lucide-react";

export function TelegramConnectButton() {
  const [connectUrl, setConnectUrl] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/telegram/connect")
      .then((res) => res.json())
      .then((data) => {
        setConnectUrl(data.connectUrl);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-slate-400 text-sm">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <a href={connectUrl} target="_blank" rel="noopener noreferrer">
        <Button
          type="button"
          className="bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          Connect Telegram
        </Button>
      </a>
      <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-sm text-blue-700">
        <p className="font-medium mb-1">How to connect:</p>
        <ol className="list-decimal list-inside space-y-1 text-xs">
          <li>Click <strong>Connect Telegram</strong> above</li>
          <li>Telegram opens with your Shopwave bot</li>
          <li>Press <strong>Start</strong> in the bot</li>
          <li>Done! You'll receive order notifications here</li>
        </ol>
      </div>
    </div>
  );
}