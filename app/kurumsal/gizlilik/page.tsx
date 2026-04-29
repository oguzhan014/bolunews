export const metadata = {
  title: "Gizlilik ve Çerez Politikası | Bolu Haber",
};

export default function GizlilikPage() {
  return (
    <>
      <h1 className="text-2xl font-black text-gray-900 mb-6 uppercase border-b pb-4">GİZLİLİK VE ÇEREZ POLİTİKASI</h1>
      
      <p className="text-lg text-gray-700 font-medium mb-8">
        Bolu Haber olarak, sitemizdeki kullanıcı deneyimini zenginleştirmek, kullanım istatistiklerini analiz etmek ve size daha uygun içerikler sunabilmek amacıyla çerezler (cookies) kullanmaktayız.
      </p>

      <div className="space-y-6">
        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Zorunlu Çerezler</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Sitemizin temel fonksiyonlarının (örn: oturum yönetimi) çalışması için gereklidir.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Analitik Çerezler</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Sitemizi kaç kişinin ziyaret ettiğini, hangi haberlerin okunduğunu (Google Analytics vb. araçlarla) anonim olarak analiz etmemizi sağlar.
          </p>
        </div>

        <div>
          <h2 className="text-[16px] font-black text-gray-900 uppercase">Çerez Yönetimi</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">
            Tarayıcınızın ayarlar kısmından çerezleri dilediğiniz zaman kapatabilir veya silebilirsiniz. Sitemizi kullanmaya devam ederek, çerez kullanımımızı kabul etmiş sayılırsınız.
          </p>
        </div>
      </div>
    </>
  );
}
