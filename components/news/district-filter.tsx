"use client";

import { useRouter } from "next/navigation";

export function DistrictFilter({ defaultValue, districts }: { defaultValue: string, districts: Record<string, string> }) {
  const router = useRouter();

  return (
    <select 
      name="ilce" 
      id="ilce"
      defaultValue={defaultValue}
      onChange={(e) => {
        if (e.target.value) {
          router.push(`/vefat-ilanlari?ilce=${e.target.value}`);
        } else {
          router.push('/vefat-ilanlari');
        }
      }}
      className="border border-gray-300 px-3 py-1.5 text-sm font-semibold text-gray-700 focus:outline-none focus:border-red-500 bg-gray-50"
    >
      <option value="">TÜM İLÇELER</option>
      {Object.entries(districts).map(([key, name]) => (
        <option key={key} value={key.toLowerCase()}>
          {name}
        </option>
      ))}
    </select>
  );
}
