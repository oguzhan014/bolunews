import { MapPin, Phone, Mail, FileText } from "lucide-react";
import { ContactForm } from "./contact-form";

export const metadata = {
  title: "İletişim | Bolu Haber",
};

export default function IletisimPage() {
  return (
    <>
      <h1 className="text-2xl font-black text-gray-900 mb-6 uppercase border-b pb-4">İLETİŞİM / BİZE ULAŞIN</h1>
      
      <p className="text-lg text-gray-700 font-medium mb-8">
        Haber ihbarlarınız, reklam ve işbirliği teklifleriniz veya geri bildirimleriniz için bize aşağıdaki kanallardan ulaşabilirsiniz.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* İletişim Bilgileri */}
        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <div className="mt-1 bg-red-100 p-2 rounded-full text-[#c0001e]">
              <MapPin size={20} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Merkez Ofis</h3>
              <p className="text-sm text-gray-600 mt-1">
                İzzet Baysal Caddesi, No: 123, Merkez<br />Bolu / Türkiye
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-1 bg-red-100 p-2 rounded-full text-[#c0001e]">
              <Phone size={20} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Telefon & WhatsApp</h3>
              <p className="text-sm text-gray-600 mt-1">
                Genel: +90 374 000 00 00<br />
                Haber İhbar: 05XX XXX XX XX
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="mt-1 bg-red-100 p-2 rounded-full text-[#c0001e]">
              <Mail size={20} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">E-Posta</h3>
              <p className="text-sm text-gray-600 mt-1">
                bilgi@boluhaber.com.tr
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="mt-1 bg-red-100 p-2 rounded-full text-[#c0001e]">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Basın Bültenleri</h3>
              <p className="text-sm text-gray-600 mt-1">
                bulten@boluhaber.com.tr
              </p>
            </div>
          </div>
        </div>

        {/* İletişim Formu */}
        <div className="bg-gray-50 border border-gray-200 p-6">
          <h3 className="font-bold text-gray-900 uppercase mb-4 text-[15px]">İletişim Formu</h3>
          <ContactForm />
        </div>

      </div>

    </>
  );
}
