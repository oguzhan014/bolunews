import { readdir, stat } from "fs/promises";
import { join } from "path";
import { Image as ImageIcon } from "lucide-react";
import { MediaGallery } from "@/components/admin/media-gallery";

export const metadata = { title: "Medya Kütüphanesi" };

export default async function MediaPage() {
  const uploadsDir = join(process.cwd(), "public", "uploads");
  let files: { name: string; url: string; size: number; date: Date }[] = [];

  try {
    const fileNames = await readdir(uploadsDir);
    
    // Yalnızca medya dosyalarını filtrele
    const mediaFiles = fileNames.filter(f => 
      f.endsWith('.jpg') || f.endsWith('.jpeg') || f.endsWith('.png') || 
      f.endsWith('.webp') || f.endsWith('.gif') || f.endsWith('.svg')
    );

    // Her dosyanın stat bilgilerini al
    const fileStats = await Promise.all(
      mediaFiles.map(async (name) => {
        const filePath = join(uploadsDir, name);
        const fileStat = await stat(filePath);
        return {
          name,
          url: `/uploads/${name}`,
          size: fileStat.size,
          date: fileStat.mtime,
        };
      })
    );

    // En yeni en üstte olacak şekilde sırala
    files = fileStats.sort((a, b) => b.date.getTime() - a.date.getTime());
  } catch (error) {
    console.error("Uploads dizini okunamadı:", error);
    // Dizin henüz yoksa boş array döner
  }

  return (
    <div className="space-y-5 max-w-7xl">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-[#c0001e] flex items-center justify-center">
          <ImageIcon size={15} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Medya Kütüphanesi</h1>
          <p className="text-[12px] text-gray-500 mt-0.5">
            Sisteme yüklenen tüm görseller ({files.length} dosya)
          </p>
        </div>
      </div>

      <MediaGallery initialFiles={files} />
    </div>
  );
}
