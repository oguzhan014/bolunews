import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { UserManager } from "@/components/admin/user-manager";
import { Users } from "lucide-react";

export const metadata = {
  title: "Kullanıcı Yönetimi | BH Studio",
};

export default async function UsersPage() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "ADMIN") {
    redirect("/bh-studio");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  const serializedUsers = users.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-900 flex items-center justify-center">
          <Users size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-[22px] font-black text-gray-900 leading-none">Kullanıcı Yönetimi</h1>
          <p className="text-[13px] text-gray-500 mt-1">
            Editörleri ve yazarları yönetin, yetkilerini belirleyin.
          </p>
        </div>
      </div>

      <UserManager initialUsers={serializedUsers as any} />
    </div>
  );
}
