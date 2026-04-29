"use client";

import { useState } from "react";
import toast from "react-hot-toast";

interface CommentFormProps {
  postId: number;
}

export function CommentForm({ postId }: CommentFormProps) {
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [content, setContent] = useState("");
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !authorEmail.trim() || !content.trim()) {
      toast.error("Lütfen tüm alanları doldurun");
      return;
    }

    setIsPending(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, authorName, authorEmail, content }),
      });

      if (res.ok) {
        toast.success("Yorumunuz alındı. İncelendikten sonra yayınlanacaktır.");
        setAuthorName("");
        setAuthorEmail("");
        setContent("");
      } else {
        toast.error("Yorum gönderilemedi");
      }
    } catch {
      toast.error("Bir hata oluştu");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="bg-gray-50 border border-gray-100 p-6 mt-8">
      <h3 className="text-[16px] font-black text-gray-900 mb-4 uppercase">Bir Yorum Bırakın</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[12px] font-bold text-gray-700 mb-1.5">Ad Soyad <span className="text-[#c0001e]">*</span></label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors"
              placeholder="Adınız Soyadınız"
              required
            />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-gray-700 mb-1.5">E-posta <span className="text-[#c0001e]">*</span></label>
            <input
              type="email"
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors"
              placeholder="E-posta adresiniz (yayınlanmaz)"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-[12px] font-bold text-gray-700 mb-1.5">Yorumunuz <span className="text-[#c0001e]">*</span></label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="w-full px-3 py-2.5 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors resize-none"
            placeholder="Düşüncelerinizi buraya yazın..."
            required
          />
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-2.5 bg-[#c0001e] text-white text-[12px] font-black uppercase tracking-wide hover:bg-[#a00019] transition-colors disabled:opacity-60"
        >
          {isPending ? "Gönderiliyor..." : "Yorumu Gönder"}
        </button>
        <p className="text-[11px] text-gray-500 mt-2 italic">
          * Yorumunuz editör onayından geçtikten sonra yayınlanacaktır.
        </p>
      </form>
    </div>
  );
}
