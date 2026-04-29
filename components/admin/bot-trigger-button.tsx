"use client";

import { useState } from "react";
import { Bot, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

export function BotTriggerButton() {
  const [loading, setLoading] = useState(false);

  const runBot = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/bot/run", {
        method: "POST",
      });
      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(data.message || `${data.count} yeni haber eklendi.`);
        // Listeyi yenilemek için sayfayı reload edebiliriz
        setTimeout(() => window.location.reload(), 1500);
      } else {
        toast.error(data.error || "Bot çalıştırılamadı.");
      }
    } catch (error) {
      console.error("Bot Trigger Error:", error);
      toast.error("Bir ağ hatası oluştu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={runBot}
      disabled={loading}
      className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white text-[12px] font-black uppercase tracking-wide hover:bg-gray-800 transition-colors disabled:opacity-50"
    >
      {loading ? (
        <>
          <RefreshCw size={14} className="animate-spin" />
          Haberler Çekiliyor...
        </>
      ) : (
        <>
          <Bot size={14} />
          TRT Botu Çalıştır
        </>
      )}
    </button>
  );
}
