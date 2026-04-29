export const metadata = {
  title: "Künye | Bolu Haber",
};

export default function KunyePage() {
  return (
    <>
      <h1 className="text-2xl font-black text-gray-900 mb-6 uppercase border-b pb-4">KÜNYE (Masthead)</h1>
      
      <p className="text-sm text-gray-500 mb-8 italic">
        (Not: İsimleri ve adresleri sonradan kendine göre güncelleyebilirsin)
      </p>

      <div className="space-y-6">
        <div>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">İmtiyaz Sahibi / Publisher</h2>
          <p className="text-lg font-bold text-gray-900">Oğuzhan Akal</p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Genel Yayın Yönetmeni / Editor in Chief</h2>
          <p className="text-lg font-bold text-gray-900">(Ad Soyad)</p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Sorumlu Yazı İşleri Müdürü / Managing Editor</h2>
          <p className="text-lg font-bold text-gray-900">(Ad Soyad)</p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Hukuk Danışmanı / Jurisconsult</h2>
          <p className="text-lg font-bold text-gray-900">(Avukat Ad Soyad)</p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Yazılım ve Sistem Yönetimi / IT & System Management</h2>
          <p className="text-lg font-bold text-gray-900">Bolu Haber Teknik Ekibi</p>
        </div>

        <hr className="my-8" />

        <div>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">İletişim Bilgileri / Contact</h2>
          <ul className="space-y-2 text-gray-700">
            <li><strong>Adres:</strong> (Bolu'daki ofis veya şirket adresi), Bolu / Türkiye</li>
            <li><strong>E-Posta:</strong> bilgi@boluhaber.com.tr</li>
            <li><strong>WhatsApp İhbar Hattı:</strong> 05XX XXX XX XX</li>
          </ul>
        </div>

        <hr className="my-8" />

        <div>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Servis Sağlayıcı / Hosting</h2>
          <p className="text-lg font-bold text-gray-900">(Sunucu Firmanızın Adı)</p>
        </div>
      </div>
    </>
  );
}
