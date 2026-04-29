"use client";

import { useState } from "react";
import Image from "next/image";
import { Trash2, Copy, Check, FileImage } from "lucide-react";
import { useRouter } from "next/navigation";

interface MediaFile {
  name: string;
  url: string;
  size: number;
  date: Date;
}

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function MediaGallery({ initialFiles }: { initialFiles: MediaFile[] }) {
  const [files, setFiles] = useState(initialFiles);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const router = useRouter();

  const handleCopy = async (url: string) => {
    try {
      const fullUrl = `${window.location.origin}${url}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch (err) {
      console.error("Kopyalama başarısız", err);
    }
  };

  const handleDelete = async (name: string) => {
    if (!confirm(`${name} dosyasını kalıcı olarak silmek istediğinize emin misiniz?`)) return;
    
    setDeleting(name);
    try {
      const res = await fetch(`/api/admin/media?name=${encodeURIComponent(name)}`, {
        method: "DELETE",
      });
      
      if (!res.ok) throw new Error("Silinemedi");
      
      setFiles(files.filter(f => f.name !== name));
      router.refresh(); // Server verisini güncelle
    } catch (error) {
      alert("Dosya silinirken bir hata oluştu!");
    } finally {
      setDeleting(null);
    }
  };

  if (files.length === 0) {
    return (
      <div className="bg-white border border-dashed border-gray-300 p-16 flex flex-col items-center justify-center text-center">
        <FileImage size={48} className="text-gray-300 mb-4" />
        <h3 className="text-gray-900 font-bold mb-1">Medya Bulunamadı</h3>
        <p className="text-sm text-gray-500 max-w-sm">
          Sisteme yüklenmiş herhangi bir görsel bulunmuyor. Yeni haber eklerken görsel yükleyebilirsiniz.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {files.map((file) => (
        <div key={file.name} className="group bg-white border border-gray-200 overflow-hidden flex flex-col hover:border-gray-400 transition-colors">
          
          {/* Thumbnail */}
          <div className="relative aspect-square bg-gray-100 overflow-hidden">
            <Image 
              src={file.url} 
              alt={file.name} 
              fill 
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
            
            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                onClick={() => handleCopy(file.url)}
                className="bg-white text-gray-900 p-2 hover:bg-[#c0001e] hover:text-white transition-colors rounded-sm"
                title="URL Kopyala"
              >
                {copiedUrl === file.url ? <Check size={16} /> : <Copy size={16} />}
              </button>
              <button
                onClick={() => handleDelete(file.name)}
                disabled={deleting === file.name}
                className="bg-white text-red-600 p-2 hover:bg-red-600 hover:text-white transition-colors rounded-sm disabled:opacity-50"
                title="Sil"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="p-2 border-t border-gray-100 bg-gray-50 flex-1 flex flex-col justify-between">
            <p className="text-[10px] font-bold text-gray-800 truncate" title={file.name}>
              {file.name}
            </p>
            <div className="flex justify-between items-center mt-1">
              <span className="text-[9px] font-bold text-gray-500 uppercase">
                {formatBytes(file.size)}
              </span>
              <span className="text-[9px] text-gray-400">
                {new Date(file.date).toLocaleDateString("tr-TR")}
              </span>
            </div>
          </div>
          
        </div>
      ))}
    </div>
  );
}
