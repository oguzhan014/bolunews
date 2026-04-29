/**
 * app/bh-studio/vefat-ilanlari/yeni/page.tsx
 */
import { ObituaryForm } from "@/components/admin/obituary-form";
import { Plus } from "lucide-react";

export const metadata = { title: "Yeni Vefat İlanı" };

export default function YeniIlanPage() {
  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-gray-700 flex items-center justify-center">
          <Plus size={15} className="text-white" />
        </div>
        <div>
          <h1 className="text-[20px] font-black text-gray-900 leading-none">Yeni Vefat İlanı</h1>
          <p className="text-[12px] text-gray-500 mt-0.5">İlan bilgilerini doldurun</p>
        </div>
      </div>
      <ObituaryForm />
    </div>
  );
}
