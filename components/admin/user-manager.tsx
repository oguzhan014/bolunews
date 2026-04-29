"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Edit2, ShieldAlert, CheckCircle, XCircle } from "lucide-react";

type Role = "ADMIN" | "EDITOR" | "AUTHOR" | "USER";

interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export function UserManager({ initialUsers }: { initialUsers: User[] }) {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "AUTHOR" as Role,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        toast.success("Kullanıcı oluşturuldu");
        setIsModalOpen(false);
        setFormData({ name: "", email: "", password: "", role: "AUTHOR" });
        router.refresh();
      } else {
        const err = await res.json();
        toast.error(err.error || "Bir hata oluştu");
      }
    } catch {
      toast.error("Sunucu hatası");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      if (res.ok) {
        toast.success(currentStatus ? "Kullanıcı pasife alındı" : "Kullanıcı aktifleştirildi");
        router.refresh();
      } else {
        toast.error("İşlem başarısız");
      }
    } catch {
      toast.error("Sunucu hatası");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleChange = async (id: number, newRole: Role) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        toast.success("Rol güncellendi");
        router.refresh();
      } else {
        toast.error("İşlem başarısız");
      }
    } catch {
      toast.error("Sunucu hatası");
    } finally {
      setIsLoading(false);
    }
  };

  const roleColors: Record<Role, string> = {
    ADMIN: "bg-purple-100 text-purple-800",
    EDITOR: "bg-blue-100 text-blue-800",
    AUTHOR: "bg-emerald-100 text-emerald-800",
    USER: "bg-gray-100 text-gray-800",
  };

  return (
    <div className="space-y-6">
      {/* Üst Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Personel Listesi</h2>
          <p className="text-[12px] text-gray-500 mt-1">
            Sisteme giriş yetkisi olan yazarlar ve editörler.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-[#c0001e] text-white text-[12px] font-bold tracking-wide uppercase hover:bg-[#a00019] transition-colors"
        >
          + Yeni Personel
        </button>
      </div>

      {/* Tablo */}
      <div className="bg-white border border-gray-200 overflow-hidden">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 font-black text-gray-600 uppercase">İsim</th>
              <th className="px-4 py-3 font-black text-gray-600 uppercase">E-Posta</th>
              <th className="px-4 py-3 font-black text-gray-600 uppercase">Rol</th>
              <th className="px-4 py-3 font-black text-gray-600 uppercase">Durum</th>
              <th className="px-4 py-3 font-black text-gray-600 uppercase text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.filter(u => u.role !== "USER").map((user) => (
              <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-bold text-gray-900">{user.name}</td>
                <td className="px-4 py-3 text-gray-600">{user.email}</td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user.id, e.target.value as Role)}
                    disabled={isLoading}
                    className={`text-[11px] font-bold uppercase tracking-wide px-2 py-1 rounded outline-none border-none cursor-pointer ${roleColors[user.role]}`}
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="EDITOR">EDITOR</option>
                    <option value="AUTHOR">AUTHOR</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  {user.isActive ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-green-600 uppercase tracking-wide">
                      <CheckCircle size={14} /> Aktif
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-red-600 uppercase tracking-wide">
                      <XCircle size={14} /> Pasif
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleToggleStatus(user.id, user.isActive)}
                    disabled={isLoading}
                    className="text-[11px] font-bold text-gray-500 hover:text-gray-900 underline transition-colors"
                  >
                    {user.isActive ? "Pasife Al" : "Aktifleştir"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ekleme Modalı */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-[16px] font-black uppercase text-gray-900">Yeni Personel Ekle</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-900">
                <ShieldAlert size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-[12px] font-bold text-gray-700 mb-1">İsim Soyisim</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-gray-700 mb-1">E-Posta</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-gray-700 mb-1">Şifre</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-gray-700 mb-1">Rol</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as Role })}
                  className="w-full px-3 py-2 border border-gray-300 text-[13px] bg-white focus:outline-none focus:border-gray-500 transition-colors"
                >
                  <option value="AUTHOR">Yazar / Muhabir (AUTHOR)</option>
                  <option value="EDITOR">Editör (EDITOR)</option>
                  <option value="ADMIN">Yönetici (ADMIN)</option>
                </select>
              </div>

              <div className="pt-4 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-600 text-[12px] font-bold uppercase hover:bg-gray-200 transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 bg-[#c0001e] text-white text-[12px] font-bold uppercase hover:bg-[#a00019] transition-colors disabled:opacity-50"
                >
                  {isLoading ? "Ekleniyor..." : "Ekle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
