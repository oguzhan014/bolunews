"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { MessageSquare, Clock, User, CheckCircle, Send } from "lucide-react";

interface Comment {
  id: number;
  authorName: string;
  content: string;
  createdAt: string | Date;
}

interface CommentSectionProps {
  postId: number;
  initialComments: Comment[];
}

export function CommentSection({ postId, initialComments }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !content.trim()) {
      toast.error("Lütfen tüm alanları doldurun.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, authorName: name, authorEmail: email, content }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success("Yorumunuz başarıyla gönderildi!");
        setSubmitted(true);
        setName("");
        setEmail("");
        setContent("");
      } else {
        toast.error(data.error?.formErrors?.[0] ?? data.error ?? "Yorum gönderilemedi.");
      }
    } catch {
      toast.error("Sunucu bağlantı hatası.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString("tr-TR", {
      day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"
    });
  };

  return (
    <section className="mt-8 bg-white p-5 md:p-8 shadow-sm border border-gray-100">
      <div className="flex items-center gap-3 border-b-2 border-gray-100 pb-4 mb-6">
        <MessageSquare className="text-[#c0001e]" size={20} />
        <h2 className="text-[18px] font-black text-gray-900 uppercase tracking-tight">
          Yorumlar <span className="text-gray-400">({comments.length})</span>
        </h2>
      </div>

      {/* Yorum Listesi */}
      <div className="space-y-6 mb-10">
        {comments.length === 0 ? (
          <p className="text-[13px] text-gray-500 italic">Henüz yorum yapılmamış. İlk yorumu siz yapın!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 text-gray-400">
                <User size={20} />
              </div>
              <div className="flex-1 bg-gray-50 p-4 rounded-br-lg rounded-bl-lg rounded-tr-lg border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-[13px] text-gray-900">{comment.authorName}</h4>
                  <span className="text-[11px] text-gray-400 flex items-center gap-1">
                    <Clock size={11} />
                    {formatDate(comment.createdAt)}
                  </span>
                </div>
                <p className="text-[13.5px] text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {comment.content}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Yorum Ekleme Formu */}
      <div className="bg-gray-50 p-5 md:p-6 border border-gray-200">
        <h3 className="text-[15px] font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Pencil size={16} className="text-[#c0001e]" /> Bir Yorum Bırakın
        </h3>

        {submitted ? (
          <div className="bg-green-50 border border-green-200 p-4 flex gap-3 text-green-800">
            <CheckCircle size={20} className="flex-shrink-0 mt-0.5 text-green-600" />
            <div>
              <p className="font-bold text-[14px]">Teşekkürler!</p>
              <p className="text-[13px] mt-1">Yorumunuz başarıyla alındı ve editör onayına gönderildi. İncelendikten sonra burada yayınlanacaktır.</p>
              <button 
                onClick={() => setSubmitted(false)}
                className="mt-3 text-[12px] font-semibold text-green-700 hover:underline"
              >
                Yeni bir yorum daha yaz
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1.5 uppercase">Adınız Soyadınız <span className="text-[#c0001e]">*</span></label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors"
                  placeholder="Örn: Ahmet Yılmaz"
                  maxLength={50}
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 mb-1.5 uppercase">E-Posta Adresiniz <span className="text-[#c0001e]">*</span></label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors"
                  placeholder="E-postanız yayınlanmayacaktır"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-[11px] font-bold text-gray-600 mb-1.5 uppercase">Yorumunuz <span className="text-[#c0001e]">*</span></label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                className="w-full px-3 py-2.5 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors resize-none"
                placeholder="Haber hakkındaki düşüncelerinizi paylaşın..."
                maxLength={1000}
                required
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <p className="text-[11px] text-gray-400 italic">
                * Yorumlar onaylandıktan sonra yayınlanır. Hakaret, küfür ve yasalara aykırı içerikler onaylanmaz.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white text-[12px] font-black uppercase tracking-wide hover:bg-[#c0001e] transition-colors disabled:opacity-60"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send size={14} />
                )}
                Yorumu Gönder
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
