import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  try {
    const { name, email, subject, message } = await req.json();

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "Lütfen tüm alanları doldurun" }, { status: 400 });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    if (adminEmail) {
      const emailSent = await sendMail({
        to: adminEmail,
        subject: `Yeni İletişim Mesajı: ${subject}`,
        html: `
          <h3>Yeni İletişim Formu Mesajı</h3>
          <p><strong>Ad Soyad:</strong> ${name}</p>
          <p><strong>E-Posta:</strong> ${email}</p>
          <p><strong>Konu:</strong> ${subject}</p>
          <hr />
          <p><strong>Mesaj:</strong></p>
          <p style="white-space: pre-wrap;">${message}</p>
        `,
      });

      if (!emailSent) {
        return NextResponse.json({ error: "Mesaj gönderilirken bir hata oluştu" }, { status: 500 });
      }
    } else {
      console.warn("ADMIN_EMAIL tanımlı değil, mesaj sadece loglandı.");
      console.log(`İletişim Mesajı: ${name} (${email}) - ${subject}\n${message}`);
    }

    return NextResponse.json({ success: true, message: "Mesajınız başarıyla gönderildi." });
  } catch (error) {
    console.error("Contact API Error:", error);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
