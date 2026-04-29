"use client";

import { useState } from "react";
import toast from "react-hot-toast";

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Bir hata oluştu");
      }

      toast.success(data.message || "Mesajınız gönderildi.");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div>
        <label className="block text-xs font-bold text-gray-700 mb-1">Ad Soyad</label>
        <input 
          type="text" 
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-gray-300 text-sm focus:outline-none focus:border-red-500" 
          placeholder="Adınız Soyadınız" 
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-700 mb-1">E-Posta</label>
        <input 
          type="email" 
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-gray-300 text-sm focus:outline-none focus:border-red-500" 
          placeholder="ornek@mail.com" 
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-700 mb-1">Konu</label>
        <input 
          type="text" 
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-gray-300 text-sm focus:outline-none focus:border-red-500" 
          placeholder="Hangi konuda ulaşıyorsunuz?" 
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-700 mb-1">Mesajınız</label>
        <textarea 
          rows={4} 
          name="message"
          value={formData.message}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-gray-300 text-sm focus:outline-none focus:border-red-500" 
          placeholder="Mesajınızı buraya yazın..."
        ></textarea>
      </div>
      <button 
        type="submit" 
        disabled={loading}
        className="w-full bg-[#c0001e] text-white py-2.5 font-bold text-sm uppercase tracking-wider hover:bg-red-800 transition-colors disabled:opacity-50"
      >
        {loading ? "Gönderiliyor..." : "Mesajı Gönder"}
      </button>
    </form>
  );
}
