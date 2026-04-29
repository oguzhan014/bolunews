import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  try {
    const { postId, content, authorName, authorEmail } = await req.json();

    if (!postId || !content || !authorName || !authorEmail) {
      return NextResponse.json({ error: "Eksik bilgi" }, { status: 400 });
    }

    const comment = await prisma.comment.create({
      data: {
        postId: parseInt(postId),
        content,
        authorName,
        authorEmail,
        isApproved: false,
        status: "PENDING",
      },
      include: {
        post: { select: { title: true } },
      },
    });

    // Admin'e bildirim e-postası gönder
    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail) {
      await sendMail({
        to: adminEmail,
        subject: "Yeni Yorum Onay Bekliyor",
        html: `
          <h3>Yeni Yorum Onay Bekliyor</h3>
          <p><strong>Haber:</strong> ${comment.post.title}</p>
          <p><strong>Yazan:</strong> ${authorName} (${authorEmail})</p>
          <p><strong>Yorum:</strong><br/>${content}</p>
          <hr />
          <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/bh-studio">Admin Paneline Git ve Onayla</a></p>
        `,
      });
    }

    return NextResponse.json({ success: true, comment });
  } catch (error) {
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
