"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, Edit2, Trash2, Tag as TagIcon, X } from "lucide-react";

interface Tag {
  id: number;
  name: string;
  slug: string;
  postCount: number;
}

export function TagManager({ tags }: { tags: Tag[] }) {
  const [search, setSearch] = useState("");
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({ name: "", slug: "" });
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();

  const filtered = tags.filter(t => 
    t.name.toLowerCase().includes(search.toLowerCase()) || 
    t.slug.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return alert("Etiket adı zorunludur");

    setLoading(true);
    try {
      const url = editingTag ? `/api/admin/tags/${editingTag.id}` : `/api/admin/tags`;
      const method = editingTag ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Bir hata oluştu");
      }
      
      setIsCreating(false);
      setEditingTag(null);
      setFormData({ name: "", slug: "" });
      router.refresh();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu etiketi silmek istediğinize emin misiniz? (Haberlerden de kaldırılacaktır)")) return;
    
    try {
      const res = await fetch(`/api/admin/tags/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Silinemedi");
      router.refresh();
    } catch (error) {
      alert("Silme işlemi başarısız!");
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
      .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 items-start">
      
      {/* Sol: Liste */}
      <div className="flex-1 w-full bg-white border border-gray-200">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Etiket ara..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-300 pl-8 pr-3 py-1.5 text-[13px] focus:outline-none focus:border-red-500"
            />
          </div>
          {!isCreating && !editingTag && (
            <button 
              onClick={() => {
                setIsCreating(true);
                setFormData({ name: "", slug: "" });
              }}
              className="bg-[#c0001e] text-white px-3 py-1.5 text-[12px] font-bold uppercase tracking-wider flex items-center gap-1 hover:bg-[#a00019]"
            >
              <Plus size={14} /> Yeni Ekle
            </button>
          )}
        </div>

        <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
          {filtered.length > 0 ? filtered.map(tag => (
            <div key={tag.id} className="flex items-center justify-between p-3 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
                  <TagIcon size={14} />
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-gray-900">{tag.name}</h3>
                  <div className="flex gap-2 text-[11px] text-gray-500 mt-0.5">
                    <span>/{tag.slug}</span>
                    <span>•</span>
                    <span>{tag.postCount} Haber</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-50 hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => {
                    setEditingTag(tag);
                    setIsCreating(false);
                    setFormData({ name: tag.name, slug: tag.slug });
                  }}
                  className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50"
                  title="Düzenle"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(tag.id)}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50"
                  title="Sil"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )) : (
            <div className="p-8 text-center text-gray-500 text-[13px]">
              Etiket bulunamadı.
            </div>
          )}
        </div>
      </div>

      {/* Sağ: Form (Sadece ekleme/düzenleme modunda) */}
      {(isCreating || editingTag) && (
        <div className="w-full md:w-80 flex-shrink-0 bg-white border border-gray-200 sticky top-4">
          <div className="p-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-[13px] font-bold uppercase tracking-wider text-gray-900">
              {editingTag ? "Etiketi Düzenle" : "Yeni Etiket"}
            </h3>
            <button 
              onClick={() => {
                setIsCreating(false);
                setEditingTag(null);
              }}
              className="text-gray-400 hover:text-red-600"
            >
              <X size={16} />
            </button>
          </div>
          
          <form onSubmit={handleSave} className="p-4 space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                Etiket Adı <span className="text-red-500">*</span>
              </label>
              <input 
                type="text" 
                required
                value={formData.name}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  name: e.target.value,
                  slug: editingTag ? formData.slug : generateSlug(e.target.value)
                })}
                className="w-full border border-gray-300 px-3 py-2 text-[13px] focus:outline-none focus:border-red-500"
                placeholder="Örn: Seçim 2024"
              />
            </div>
            
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                URL (Slug)
              </label>
              <input 
                type="text" 
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full border border-gray-300 px-3 py-2 text-[13px] focus:outline-none focus:border-red-500"
              />
              <p className="text-[10px] text-gray-400 mt-1">Otomatik oluşturulur, dilerseniz değiştirebilirsiniz.</p>
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gray-900 text-white font-bold text-[12px] uppercase py-2.5 hover:bg-black disabled:opacity-50"
            >
              {loading ? "Kaydediliyor..." : "Kaydet"}
            </button>
          </form>
        </div>
      )}
      
    </div>
  );
}
