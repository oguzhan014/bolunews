export const metadata = {
  title: "KVKK Aydınlatma Metni | Bolu Haber",
};

export default function KvkkPage() {
  return (
    <>
      <h1 className="text-2xl font-black text-gray-900 mb-6 uppercase border-b pb-4">KVKK AYDINLATMA METNİ</h1>
      
      <p className="text-lg text-gray-700 font-medium mb-8">
        6698 Sayılı Kişisel Verilerin Korunması Kanunu Aydınlatma Metni
      </p>

      <div className="space-y-6">
        <p className="text-gray-700 leading-relaxed">
          Bolu Haber (boluhaber.com.tr) olarak kişisel verilerinizin güvenliğine büyük önem vermekteyiz. Ziyaretçilerimize ait kişisel veriler, 6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;)&apos;na uygun olarak işlenmekte ve muhafaza edilmektedir.
        </p>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">1. Veri Sorumlusu</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Bolu Haber, KVKK kapsamında veri sorumlusu sıfatıyla hareket etmektedir.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">2. İşlenen Kişisel Veriler ve İşlenme Amacı</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Sitemizi ziyaretiniz sırasında IP adresiniz, tarayıcı bilgileriniz ve iletişim formu doldurmanız halinde adınız, e-posta adresiniz gibi verileriniz; sitemizin istatistiksel analizlerinin yapılması, kullanıcı deneyiminin iyileştirilmesi ve hukuki yükümlülüklerimizin yerine getirilmesi amacıyla işlenmektedir.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">3. Verilerin Aktarımı</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Kişisel verileriniz, yasal zorunluluklar haricinde üçüncü şahıslarla paylaşılmamaktadır.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">4. İlgili Kişi Hakları</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            KVKK&apos;nın 11. maddesi uyarınca; verilerinizin işlenip işlenmediğini öğrenme, silinmesini veya düzeltilmesini talep etme hakkına sahipsiniz. Taleplerinizi <strong>bilgi@boluhaber.com.tr</strong> adresine iletebilirsiniz.
          </p>
        </div>
      </div>
    </>
  );
}
