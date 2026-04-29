/**
 * app/bh-studio/ayarlar/page.tsx
 * Site Ayarları Paneli — Server Component
 */
import { prisma } from "@/lib/prisma";
import { SettingsForm } from "@/components/admin/settings-form";
import { Settings2 } from "lucide-react";

export const metadata = { title: "Site Ayarları" };

export default async function AyarlarPage() {
  const settings = await prisma.siteSetting.upsert({
    where:  { id: 1 },
    update: {},
    create: { id: 1, siteName: "Bolu Haber", siteTagline: "Bolu'nun Haber Merkezi" },
  });

  /* Date → string dönüşümü; yeni alanlar için null fallback */
  const plain = {
    ...settings,
    whatsappUrl:  settings.whatsappUrl  ?? null,
    metaKeywords: settings.metaKeywords ?? null,
    updatedAt:    settings.updatedAt.toISOString(),
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-[#c0001e] flex items-center justify-center">
          <Settings2 size={15} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Site Ayarları</h1>
          <p className="text-[12px] text-gray-500 mt-0.5">
            Son güncelleme: {new Date(plain.updatedAt).toLocaleString("tr-TR")}
          </p>
        </div>
      </div>
      <SettingsForm settings={plain} />
    </div>
  );
}
