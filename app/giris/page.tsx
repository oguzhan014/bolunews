/**
 * app/giris/page.tsx
 * Giriş sayfası — NextAuth Credentials login
 */
"use client";

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, LogIn, AlertCircle } from "lucide-react";

export default function GirisPage() {
  const router      = useRouter();
  const params      = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "/bh-studio";

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error,    setError]    = useState("");
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    startTransition(async () => {
      const res = await signIn("credentials", {
        email, password, redirect: false,
      });

      if (res?.error) {
        setError("Email veya şifre hatalı. Lütfen tekrar deneyin.");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    });
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <div className="flex items-baseline justify-center gap-0.5">
              <span className="text-[28px] font-black text-[#c0001e]">BOLU</span>
              <span className="text-[28px] font-black text-gray-900">HABER</span>
            </div>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">
              Yönetim Paneli
            </p>
          </Link>
        </div>

        {/* Kart */}
        <div className="bg-white border border-gray-200 shadow-sm p-8">

          <h1 className="text-[18px] font-black text-gray-900 mb-1">Giriş Yap</h1>
          <p className="text-[12px] text-gray-500 mb-6">
            Devam etmek için hesabınıza giriş yapın.
          </p>

          {/* Hata Mesajı */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2.5 mb-4">
              <AlertCircle size={14} className="flex-shrink-0" />
              <span className="text-[12px] font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-[12px] font-bold text-gray-700 mb-1.5">
                Email Adresi
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="editor@boluhaber.com.tr"
                className="w-full px-3 py-2.5 border border-gray-300 text-[13px] focus:outline-none focus:border-[#c0001e] transition-colors bg-white"
              />
            </div>

            {/* Şifre */}
            <div>
              <label className="block text-[12px] font-bold text-gray-700 mb-1.5">
                Şifre
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 pr-10 border border-gray-300 text-[13px] focus:outline-none focus:border-[#c0001e] transition-colors bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Giriş Butonu */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#c0001e] text-white text-[13px] font-black uppercase tracking-wider hover:bg-[#a00019] transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Giriş Yapılıyor...
                </>
              ) : (
                <>
                  <LogIn size={15} />
                  Giriş Yap
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center mt-4 text-[11px] text-gray-400">
          <Link href="/" className="hover:text-[#c0001e] transition-colors">
            ← Siteye Dön
          </Link>
        </p>
      </div>
    </div>
  );
}
