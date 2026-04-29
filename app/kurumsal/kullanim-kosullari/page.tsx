export const metadata = {
  title: "Kullanım Koşulları | Bolu Haber",
};

export default function KullanimKosullariPage() {
  return (
    <>
      <h1 className="text-2xl font-black text-gray-900 mb-6 uppercase border-b pb-4">KULLANIM KOŞULLARI</h1>
      
      <p className="text-lg text-gray-700 font-medium mb-8">
        Site Kullanım Şartları ve Telif Hakları
      </p>

      <div className="space-y-6">
        <p className="text-gray-700 leading-relaxed mb-6">
          boluhaber.com.tr alan adlı web sitesini (kısaca &quot;Site&quot;) ziyaret eden tüm kullanıcılar, aşağıdaki şartları kabul etmiş sayılır:
        </p>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Telif Hakları</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Sitede yayınlanan tüm haber, fotoğraf, video ve yazılı içeriklerin telif hakları Bolu Haber&apos;e aittir. Önceden yazılı izin alınmaksızın, kaynak gösterilse dahi içeriklerin tamamı kopyalanamaz veya ticari amaçla kullanılamaz. Sadece haberin bir kısmı alıntılanıp, sitemize &quot;aktif ve tıklanabilir link&quot; verilerek paylaşım yapılabilir.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Kullanıcı Sorumluluğu</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Sitede yer alan haberlere yapılan ziyaretçi yorumları, yorumu yazan kişinin kendi hukuki sorumluluğundadır. Bolu Haber, onay sürecinden geçse dahi yorumların içeriğinden dolayı yasal sorumluluk kabul etmez.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Değişiklik Hakkı</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Bolu Haber, önceden haber vermeksizin site kullanım koşullarını değiştirme hakkını saklı tutar.
          </p>
        </div>
      </div>
    </>
  );
}
