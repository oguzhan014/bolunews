import { HeroGrid } from "@/components/news/hero-grid";
import { SectionBlock } from "@/components/news/section-block";
import { MostRead } from "@/components/news/most-read";

// ── Gerçek Unsplash görselleri (URL tabanlı, veritabanına geçince DB'den gelecek)
const DEMO_NEWS = [
  {
    id: 1,
    title: "Bolu'da Dev Altyapı Yatırımı: 500 Milyon TL'lik Proje Resmen Başladı",
    slug: "bolu-altyapi-yatirimi",
    excerpt: "Bolu Belediyesi'nin şehrin dört bir yanını kapsayan dev altyapı projesi hayata geçirildi. Yollar, parklar ve sosyal donatı alanları yenileniyor.",
    imageUrl: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
    category: { name: "Bolu", slug: "bolu" },
    publishedAt: new Date(Date.now() - 1 * 3600000).toISOString(),
  },
  {
    id: 2,
    title: "Bolu Valisi Açıkladı: İlçelerde Yeni Yatırım Atağı Başlıyor",
    slug: "bolu-vali-yatirim",
    excerpt: "Bolu Valisi, basın toplantısında ilçelere yönelik kapsamlı ekonomik kalkınma planlarını kamuoyuyla paylaştı.",
    imageUrl: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&q=80",
    category: { name: "Gündem", slug: "gundem" },
    publishedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 3,
    title: "Mengen Aşçılık Festivali Bu Yıl Rekor Kırdı: 200 Bin Ziyaretçi",
    slug: "mengen-festival-rekor",
    excerpt: "Türkiye'nin en köklü gastronomi festivallerinden Mengen Aşçılık Festivali rekor katılımla tamamlandı.",
    imageUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
    category: { name: "Kültür-Sanat", slug: "kultur-sanat" },
    publishedAt: new Date(Date.now() - 3 * 3600000).toISOString(),
  },
  {
    id: 4,
    title: "Boluspor Kritik Maçtan 3 Puanla Ayrıldı, Taraftarlar Coştu",
    slug: "boluspor-3-puan",
    excerpt: "Boluspor, sezonun en kritik deplasmanından galip ayrılarak ligin üst sıralarına tutundu.",
    imageUrl: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&q=80",
    category: { name: "Spor", slug: "spor" },
    publishedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: 5,
    title: "Gerede-Bolu Yolu Çift Şeride Çıkarılıyor, Çalışmalar Başladı",
    slug: "gerede-bolu-yolu",
    excerpt: "Karayolları'nın uzun süredir beklenen Gerede-Bolu yolu projesinde ilk kazma vuruldu.",
    imageUrl: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80",
    category: { name: "Bolu", slug: "bolu" },
    publishedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
  },
  {
    id: 6,
    title: "Bolu'da Konut Fiyatları Yüzde 18 Arttı, Uzmanlar Uyarıyor",
    slug: "bolu-konut-fiyatlari",
    excerpt: "Son çeyrekte Bolu'daki konut satış fiyatları geçen yıla kıyasla ciddi oranda yükseldi.",
    imageUrl: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80",
    category: { name: "Ekonomi", slug: "ekonomi" },
    publishedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
  },
  {
    id: 7,
    title: "Mudurnu'da Tarihi Köprü Restore Edildi, Turizme Büyük Katkı Bekleniyor",
    slug: "mudurnu-kopru-restorasyon",
    excerpt: "Yüzyıllık tarihe sahip köprünün restorasyonu tamamlandı. Bölge, turizm açısından yeniden canlanacak.",
    imageUrl: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80",
    category: { name: "Bolu", slug: "bolu" },
    publishedAt: new Date(Date.now() - 7 * 3600000).toISOString(),
  },
  {
    id: 8,
    title: "Bolu Üniversitesi Uluslararası Bilim Ödülü Kazandı",
    slug: "bolu-universitesi-odul",
    excerpt: "Abant İzzet Baysal Üniversitesi araştırmacıları, çevre bilimleri alanında prestijli ödüle layık görüldü.",
    imageUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80",
    category: { name: "Eğitim", slug: "egitim" },
    publishedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
  },
  {
    id: 9,
    title: "Göynük'te Doğa Yürüyüşleri Sezonu Açıldı, Rezervasyonlar Doldu",
    slug: "goynuk-doga-yuruyusleri",
    excerpt: "Her yıl binlerce doğaseveri ağırlayan Göynük, yeni sezonda yüz yüze buluşmalara hazır.",
    imageUrl: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80",
    category: { name: "Turizm", slug: "turizm" },
    publishedAt: new Date(Date.now() - 9 * 3600000).toISOString(),
  },
  {
    id: 10,
    title: "Seben Gölü'nde Kamp Sezonu Başladı: Doğanın Kalbi Bolu'da Atıyor",
    slug: "seben-golu-kamp-sezonu",
    excerpt: "Seben Gölü çevresindeki kamp alanları bu yıl daha donanımlı hizmet verecek.",
    imageUrl: "https://images.unsplash.com/photo-1510312305653-8ed496efae75?w=800&q=80",
    category: { name: "Turizm", slug: "turizm" },
    publishedAt: new Date(Date.now() - 10 * 3600000).toISOString(),
  },
  {
    id: 11,
    title: "Bolu'da Teknoloji Girişimleri Artıyor: Genç Nüfus Öncü Rol Üstleniyor",
    slug: "bolu-teknoloji-girisimleri",
    excerpt: "Bolu'nun genç girişimcileri teknopark bünyesinde yenilikçi projelerle öne çıkıyor.",
    imageUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80",
    category: { name: "Teknoloji", slug: "teknoloji" },
    publishedAt: new Date(Date.now() - 11 * 3600000).toISOString(),
  },
  {
    id: 12,
    title: "Dörtdivan'da Organik Tarım Fuarı Büyük İlgi Gördü",
    slug: "dortdivan-organik-tarim",
    excerpt: "Dörtdivan ilçesinde düzenlenen organik tarım fuarına çevre illerden yoğun katılım yaşandı.",
    imageUrl: "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?w=800&q=80",
    category: { name: "Bolu", slug: "bolu" },
    publishedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
];

// Kategorilere göre ayrıştırma
const HERO_NEWS = DEMO_NEWS.slice(0, 6);
const BOLU_NEWS = DEMO_NEWS.filter(n => ["bolu"].includes(n.category.slug));
const GUNDEM_NEWS = [...DEMO_NEWS.filter(n => n.category.slug === "gundem"), ...DEMO_NEWS.slice(0, 4)];
const EKONOMI_NEWS = DEMO_NEWS.filter(n => n.category.slug === "ekonomi");
const SPOR_NEWS = DEMO_NEWS.filter(n => n.category.slug === "spor");
const TURIZM_NEWS = DEMO_NEWS.filter(n => n.category.slug === "turizm");

// Sidebar En Çok Okunanlar (demo)
const MOST_READ = DEMO_NEWS.slice(0, 5).map(n => ({ ...n, viewCount: Math.floor(Math.random() * 50000) + 5000 }));

export default function HomePage() {
  return (
    <div className="bg-[#f0f0f0]">
      {/*
        ══════════════════════════════════════════════════
        3-KOLON LAYOUT:
        [160px Sol Reklam] | [1140px İçerik] | [160px Sağ Reklam]
        Reklamlar sticky — sadece içerik kayıyor
        ══════════════════════════════════════════════════
      */}
      <div className="flex justify-center">

        {/* ── SOL REKLAM KOLONU (Sticky) ─────────────────── */}
        <div className="hidden xl:flex flex-col items-center pt-4 w-[160px] flex-shrink-0">
          <div className="sticky top-[110px] flex flex-col gap-3">
            {/* Dikey Banner 160x600 */}
            <div
              className="w-[160px] h-[600px] bg-gradient-to-b from-gray-800 to-gray-900 border border-gray-300 flex flex-col items-center justify-center gap-2 rounded overflow-hidden"
              id="left-ad-banner"
            >
              <span className="text-[9px] text-gray-500 uppercase tracking-[0.2em] font-bold writing-mode-vertical">
                Reklam
              </span>
              <span className="text-[9px] text-gray-600 font-bold">160×600</span>
            </div>
          </div>
        </div>

        {/* ── ANA İÇERİK (1140px) ────────────────────────── */}
        <div className="flex-1 max-w-[1140px] min-w-0">

          {/* ── HEADER ALTI REKLAM BANDI (728x90) ─────────── */}
          <div className="bg-white border-b border-gray-200 py-2 px-3 hidden md:flex items-center justify-center">
            <div
              className="w-[728px] h-[90px] bg-gradient-to-r from-gray-100 to-gray-200 border border-dashed border-gray-300 flex items-center justify-center rounded"
              id="leaderboard-ad"
            >
              <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                Reklam Alanı — 728×90
              </span>
            </div>
          </div>

          {/* ── CNN TÜRK STİLİ HERO GRİD ───────────────────── */}
          <div className="px-2 pt-2">
            <HeroGrid news={HERO_NEWS as any} />
          </div>

          {/* ── ANA ALAN + SIDEBAR ─────────────────────────── */}
          <div className="px-2 pb-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 mt-3">

              {/* ══ HABER AKIŞI (8 Kolon) ══════════════════ */}
              <div className="lg:col-span-8 flex flex-col gap-0">

                {/* Bolu Haberleri */}
                <SectionBlock
                  title="Bolu Haberleri"
                  slug="bolu"
                  news={BOLU_NEWS as any}
                  colorHex="#c0001e"
                  variant="featured-list"
                />

                {/* Gündem */}
                <SectionBlock
                  title="Gündem"
                  slug="gundem"
                  news={GUNDEM_NEWS as any}
                  colorHex="#1a1a2e"
                  variant="grid-4"
                />

                {/* İçerik Arası Reklam */}
                <div className="bg-white border border-gray-200 p-2 mb-3 flex items-center justify-center" id="in-content-ad">
                  <div className="w-full h-[90px] bg-gray-100 border border-dashed border-gray-300 flex items-center justify-center">
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Reklam — 600×90</span>
                  </div>
                </div>

                {/* Ekonomi */}
                <SectionBlock
                  title="Ekonomi"
                  slug="ekonomi"
                  news={EKONOMI_NEWS.length > 0 ? EKONOMI_NEWS as any : DEMO_NEWS.slice(5, 9) as any}
                  colorHex="#15803d"
                  variant="grid-2-list"
                />

                {/* Spor */}
                <SectionBlock
                  title="Spor"
                  slug="spor"
                  news={SPOR_NEWS.length > 0 ? SPOR_NEWS as any : DEMO_NEWS.slice(3, 7) as any}
                  colorHex="#1d4ed8"
                  variant="grid-4"
                />

                {/* Turizm */}
                <SectionBlock
                  title="Turizm & Doğa"
                  slug="turizm"
                  news={TURIZM_NEWS.length > 0 ? TURIZM_NEWS as any : DEMO_NEWS.slice(8, 12) as any}
                  colorHex="#0e7490"
                  variant="grid-2-list"
                />

              </div>

              {/* ══ SAĞ SIDEBAR (4 Kolon) ══════════════════ */}
              <aside className="lg:col-span-4 flex flex-col gap-3">

                {/* Reklam 300x250 — Sidebar Üst */}
                <div
                  className="bg-gradient-to-br from-gray-100 to-gray-200 border border-dashed border-gray-300 h-[250px] flex items-center justify-center"
                  id="sidebar-ad-top"
                >
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                    Reklam — 300×250
                  </span>
                </div>

                {/* Sosyal Medya */}
                <div className="bg-white border border-gray-200 overflow-hidden" id="social-follow">
                  <div className="bg-gray-900 text-white text-[11px] font-black uppercase tracking-widest text-center py-2">
                    Bizi Takip Edin
                  </div>
                  <div className="flex flex-col divide-y divide-gray-100">
                    {[
                      { label: "Facebook'ta Takip Et", bg: "#1877f2", count: "24.500" },
                      { label: "Twitter'da Takip Et",  bg: "#000000", count: "18.200" },
                      { label: "Instagram'da Takip Et", bg: "#c13584", count: "31.700" },
                      { label: "YouTube'da İzle",       bg: "#ff0000", count: "9.400"  },
                    ].map((sm) => (
                      <a
                        key={sm.label}
                        href="#"
                        className="flex items-center justify-between px-3 py-2.5 text-white font-bold text-[11px] hover:opacity-90 transition-opacity"
                        style={{ backgroundColor: sm.bg }}
                      >
                        <span>{sm.label}</span>
                        <span className="text-white/60 text-[10px]">{sm.count}</span>
                      </a>
                    ))}
                  </div>
                </div>

                {/* En Çok Okunanlar */}
                <MostRead news={MOST_READ as any} />

                {/* Hava Durumu */}
                <div className="bg-white border border-gray-200 overflow-hidden" id="weather-widget">
                  <div className="bg-[#1a3a5c] text-white text-[11px] font-black uppercase tracking-widest text-center py-2">
                    Bolu Hava Durumu
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="text-3xl font-black text-gray-800">14°C</div>
                        <div className="text-xs text-gray-500">Parçalı Bulutlu</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">Nem: %68 | Rüzgar: 12 km/s</div>
                      </div>
                      <div className="text-5xl">⛅</div>
                    </div>
                    <div className="grid grid-cols-5 gap-1 border-t border-gray-100 pt-3 text-[10px]">
                      {[
                        { g: "Paz", ic: "🌤️", d: 12 },
                        { g: "Pzt", ic: "🌧️", d: 9  },
                        { g: "Sal", ic: "☀️", d: 17 },
                        { g: "Çar", ic: "⛅", d: 15 },
                        { g: "Per", ic: "🌦️", d: 11 },
                      ].map(({ g, ic, d }) => (
                        <div key={g} className="text-center">
                          <div className="text-gray-400">{g}</div>
                          <div className="text-base my-0.5">{ic}</div>
                          <div className="font-bold text-gray-700">{d}°</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Vefat İlanları */}
                <div className="bg-white border border-gray-200 overflow-hidden" id="obituary-widget">
                  <div className="bg-gray-700 text-white text-[11px] font-black uppercase tracking-widest text-center py-2">
                    Vefat İlanları
                  </div>
                  <div className="divide-y divide-gray-100">
                    {[
                      { name: "Ahmet Yıldız", district: "Merkez", age: "74" },
                      { name: "Fatma Kaya",   district: "Gerede", age: "81" },
                      { name: "Mehmet Demir", district: "Mengen", age: "68" },
                    ].map((p) => (
                      <div key={p.name} className="flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors cursor-pointer">
                        <div className="w-8 h-8 bg-gray-200 flex items-center justify-center text-base flex-shrink-0 rounded-full">
                          🕊️
                        </div>
                        <div>
                          <p className="text-[12px] font-bold text-gray-800">{p.name}</p>
                          <p className="text-[10px] text-gray-400">{p.district} • {p.age} yaşında • Bugün</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-2 border-t border-gray-100 bg-gray-50">
                    <a href="/vefat-ilanlari" className="block text-center text-[11px] text-[#c0001e] font-semibold hover:underline">
                      Tüm Vefat İlanlarını Gör →
                    </a>
                  </div>
                </div>

                {/* Reklam 300x250 — Sidebar Alt (Sticky) */}
                <div className="sticky top-[110px]">
                  <div
                    className="bg-gradient-to-br from-gray-100 to-gray-200 border border-dashed border-gray-300 h-[250px] flex items-center justify-center"
                    id="sidebar-ad-sticky"
                  >
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                      Reklam — 300×250
                    </span>
                  </div>
                </div>

              </aside>
            </div>
          </div>
        </div>

        {/* ── SAĞ REKLAM KOLONU (Sticky) ─────────────────── */}
        <div className="hidden xl:flex flex-col items-center pt-4 w-[160px] flex-shrink-0">
          <div className="sticky top-[110px] flex flex-col gap-3">
            {/* Dikey Banner 160x600 */}
            <div
              className="w-[160px] h-[600px] bg-gradient-to-b from-gray-800 to-gray-900 border border-gray-300 flex flex-col items-center justify-center gap-2 rounded overflow-hidden"
              id="right-ad-banner"
            >
              <span className="text-[9px] text-gray-500 uppercase tracking-[0.2em] font-bold">
                Reklam
              </span>
              <span className="text-[9px] text-gray-600 font-bold">160×600</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
