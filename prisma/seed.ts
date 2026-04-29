/**
 * prisma/seed.ts
 * Demo haberler, kategori ve kullanıcı oluşturur.
 * Çalıştır: pnpm tsx prisma/seed.ts
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PostStatus } from "@prisma/client";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter } as any);

const CATEGORIES = [
  { name: "Bolu",         slug: "bolu",         color: "#c0001e" },
  { name: "Gündem",       slug: "gundem",        color: "#1a1a2e" },
  { name: "Ekonomi",      slug: "ekonomi",       color: "#15803d" },
  { name: "Spor",         slug: "spor",          color: "#1d4ed8" },
  { name: "Turizm",       slug: "turizm",        color: "#0e7490" },
  { name: "Kültür-Sanat", slug: "kultur-sanat",  color: "#7c3aed" },
  { name: "Eğitim",       slug: "egitim",        color: "#92400e" },
  { name: "Teknoloji",    slug: "teknoloji",      color: "#0369a1" },
];

const NEWS = [
  {
    title: "Bolu'da Dev Altyapı Yatırımı: 500 Milyon TL'lik Proje Resmen Başladı",
    slug: "bolu-altyapi-yatirimi-500-milyon",
    excerpt: "Bolu Belediyesi'nin şehrin dört bir yanını kapsayan dev altyapı projesi hayata geçirildi. Proje kapsamında yollar, su şebekesi ve parklar yenilenecek.",
    content: `<p>Bolu Belediyesi, şehrin dört bir yanını kapsayan kapsamlı bir altyapı yatırımının startını verdi. 500 milyon TL bütçeyle hayata geçirilecek olan proje; yollar, su şebekesi, parklar ve yeşil alanları kapsıyor.</p>`,
    imageUrl: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=900&q=80",
    catSlug: "bolu",
    isFeatured: true,
  },
  {
    title: "Bolu Valisi Açıkladı: İlçelerde Kapsamlı Yatırım Atağı Başlıyor",
    slug: "bolu-valisi-ilceler-yatirim",
    excerpt: "Bolu Valiliği, ilçe bazlı kalkınma planını açıkladı. Gerede, Mengen, Mudurnu ve Göynük'e özel bütçeler tahsis edildi.",
    content: `<p>Bolu Valisi, haftalık basın toplantısında ilçe kalkınma planını kamuoyuyla paylaştı. Plan kapsamında Bolu'nun dokuz ilçesinin her birine özel projeler hayata geçirilecek.</p>`,
    imageUrl: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=900&q=80",
    catSlug: "bolu",
  },
  {
    title: "Mengen Aşçılık Festivali Bu Yıl Rekor Kırdı: 200 Bin Ziyaretçi",
    slug: "mengen-ascılik-festivali-rekor",
    excerpt: "Türkiye'nin en köklü gastronomi festivallerinden Mengen Aşçılık Festivali, bu yıl rekor katılımla tamamlandı.",
    content: `<p>Bolu'nun Mengen ilçesinde her yıl düzenlenen Aşçılık Festivali, bu yıl 200 bin ziyaretçiye ev sahipliği ederek yeni bir rekor kırdı.</p>`,
    imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&q=80",
    catSlug: "kultur-sanat",
    isFeatured: true,
  },
  {
    title: "Boluspor Kritik Maçtan 3 Puanla Ayrıldı, Taraftarlar Coştu",
    slug: "boluspor-kritik-mac-3-puan",
    excerpt: "Boluspor, evinde oynadığı kritik ligde rakibini 2-0 mağlup ederek üst sıralara tırmandı.",
    content: `<p>Boluspor, Atatürk Stadyumu'nda oynanan kritik lig maçında rakibini 2-0 mağlup etti.</p>`,
    imageUrl: "https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=900&q=80",
    catSlug: "spor",
  },
  {
    title: "TBMM'de Bolu Milletvekilleri Kentsel Dönüşüm Tasarısını Destekledi",
    slug: "tbmm-bolu-milletvekilleri-kentsel-donusum",
    excerpt: "Meclis'te görüşülen kentsel dönüşüm yasa tasarısı, Bolu milletvekillerinin büyük çoğunluğunun oyuyla kabul gördü.",
    content: `<p>Türkiye Büyük Millet Meclisi'nde görüşülen kentsel dönüşüm yasa tasarısı, Bolu'yu yakından ilgilendiren maddeler içeriyor.</p>`,
    imageUrl: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=900&q=80",
    catSlug: "gundem",
  },
  {
    title: "Bolu'da Konut Fiyatları Yüzde 18 Arttı, Uzmanlar Uyarıyor",
    slug: "bolu-konut-fiyatlari-artis",
    excerpt: "Son çeyrekte Bolu'daki konut satış fiyatları geçen yıla kıyasla ciddi oranda yükseldi.",
    content: `<p>Bolu'da konut piyasası hareketli günler geçiriyor. Yılın ilk çeyreğinde ortalama konut fiyatı metrekare başına yüzde 18 artış gösterdi.</p>`,
    imageUrl: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=900&q=80",
    catSlug: "ekonomi",
  },
  {
    title: "Bolu Üniversitesi Yapay Zeka Araştırma Merkezi Kuruyor",
    slug: "bolu-universitesi-yapay-zeka-merkezi",
    excerpt: "Abant İzzet Baysal Üniversitesi, TÜBİTAK desteğiyle kuracağı yapay zeka araştırma merkezini duyurdu.",
    content: `<p>Abant İzzet Baysal Üniversitesi, TÜBİTAK'ın 1505 programı kapsamında sağlanan destekle yapay zeka araştırma merkezi kuracak.</p>`,
    imageUrl: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=900&q=80",
    catSlug: "teknoloji",
  },
  {
    title: "Bolu Dağı Tüneli'nde Bakım Çalışması: Sürücülere Alternatif Güzergah",
    slug: "bolu-dagi-tuneli-bakim-calismasi",
    excerpt: "Bolu Dağı Tüneli'nin İstanbul istikametinde planlı bakım çalışmaları nedeniyle trafik Abant kavşağından D-100'e aktarılıyor.",
    content: "<p>Bolu Dağı Tüneli'nde periyodik bakım çalışmaları başlıyor. Karayolları ekipleri, tünel içindeki jet fanların ve aydınlatma sistemlerinin kontrolünü yapacak.</p>",
    imageUrl: "https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=900&q=80",
    catSlug: "bolu",
  },
  {
    title: "Bolu'da Yöresel Ürünler Pazarı Modernize Ediliyor",
    slug: "bolu-yoresel-urunler-pazari-modern",
    excerpt: "Bolu'nun meşhur pazarı, hem esnafın hem de vatandaşların daha rahat alışveriş yapabilmesi için baştan aşağı yenileniyor.",
    content: "<p>Bolu Belediyesi, yöresel ürünler pazarını modern bir yapıya kavuşturmak için düğmeye bastı.</p>",
    imageUrl: "https://images.unsplash.com/photo-1488459711615-228213446af5?w=900&q=80",
    catSlug: "bolu",
  },
  {
    title: "Merkez Bankası Faiz Kararını Açıkladı: Piyasaların Gözü Bolu'da",
    slug: "merkez-bankasi-faiz-karari-piyasa",
    excerpt: "Merkez Bankası Para Politikası Kurulu, yılın son toplantısında faiz kararını sabit tuttu.",
    content: "<p>Ekonomi çevrelerinin merakla beklediği faiz kararı açıklandı.</p>",
    imageUrl: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=900&q=80",
    catSlug: "ekonomi",
  },
  {
    title: "Bolu'da Girişimcilik Zirvesi: Yeni Nesil İş Modelleri Tartışıldı",
    slug: "bolu-girisimcilik-zirvesi-is-modelleri",
    excerpt: "Üniversite ve sanayi iş birliğiyle düzenlenen zirvede, Bolu'nun genç girişimcileri projelerini tanıttı.",
    content: "<p>Bolu Ticaret ve Sanayi Odası ev sahipliğinde düzenlenen zirve, Türkiye'nin önde gelen melek yatırımcılarını ağırladı.</p>",
    imageUrl: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=900&q=80",
    catSlug: "teknoloji",
  },
  {
    title: "Abant Gölü'nde Kış Hazırlıkları Tamamlandı",
    slug: "abant-golu-kis-hazirliklari-tamam",
    excerpt: "Bolu'nun incisi Abant, kış sezonunda gelecek misafirlerini bekliyor.",
    content: "<p>Kar yağışının beklendiği Abant Milli Parkı'nda tüm hazırlıklar tamam.</p>",
    imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&q=80",
    catSlug: "turizm",
  },
  {
    title: "Boluspor Transfer Çalışmalarına Hız Verdi",
    slug: "boluspor-transfer-calismalari-hiz",
    excerpt: "Kırmızı-beyazlı ekip, devre arası transfer dönemi için listedeki 3 kritik isimle görüşmelere başladı.",
    content: "<p>Yönetim kurulu ve teknik ekip, eksik bölgeleri belirleyerek takviye çalışmalarına başladı.</p>",
    imageUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=900&q=80",
    catSlug: "spor",
  },
  {
    title: "Bolu'da Eski Fotoğraflar Sergisi Açıldı",
    slug: "bolu-eski-fotograflar-sergisi-acildi",
    excerpt: "Bolu'nun 1950'li yıllardan günümüze değişimini gözler önüne seren sergi, büyük ilgi görüyor.",
    content: "<p>Kültür Merkezi'nde açılan sergide, şehrin unutulmaya yüz tutmuş mimari yapıları fotoğraflarla anlatılıyor.</p>",
    imageUrl: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&q=80",
    catSlug: "kultur-sanat",
  },
  {
    title: "Yedigöller Yolu Modernize Edildi",
    slug: "yedigoller-yolu-modernize-edildi",
    excerpt: "Yedigöller Milli Parkı'na giden dik ve virajlı yollarda asfaltlama çalışmaları tamamlandı.",
    content: "<p>Özellikle sonbaharda yoğun ilgi gören Yedigöller yolu, artık çok daha güvenli.</p>",
    imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900&q=80",
    catSlug: "turizm",
  },
  {
    title: "Bolu'da Yeni Kütüphane Projesi Onaylandı",
    slug: "bolu-yeni-kutuphane-projesi-onay",
    excerpt: "Şehir merkezinde yapılacak olan dijital tabanlı yeni nesil kütüphane projesi onay aldı.",
    content: "<p>Modern mimarisiyle dikkat çeken kütüphane, bir sosyal yaşam merkezi olarak tasarlandı.</p>",
    imageUrl: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=900&q=80",
    catSlug: "egitim",
  },
  {
    title: "Bolu'da Hava Kirliliğiyle Mücadele: Doğalgaz Destekleri",
    slug: "bolu-hava-kirliligi-dogalgaz-destek",
    excerpt: "Hava kalitesini artırmak için düşük gelirli ailelere doğalgaz dönüşüm desteği verilecek.",
    content: "<p>Çevre ve Şehircilik Bakanlığı ile koordineli yürütülen projede, temiz enerji teşvik edilecek.</p>",
    imageUrl: "https://images.unsplash.com/photo-1473081556163-2a17de81fc97?w=900&q=80",
    catSlug: "gundem",
  },
  {
    title: "Seben Gölü Kamp Sezonu Başlıyor",
    slug: "seben-golu-kamp-sezonu-basliyor",
    excerpt: "Bolu'nun yükselen değeri Seben Gölü'nde kampçıların yeni sezon hazırlıkları tamamlandı.",
    content: "<p>Doğayla iç içe vakit geçirmek isteyenler için Seben Gölü eşsiz bir alternatif sunuyor.</p>",
    imageUrl: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=900&q=80",
    catSlug: "turizm",
  },
  {
    title: "Bolu'da Gastronomi Günleri Başlıyor",
    slug: "bolu-gastronomi-gunleri-basliyor",
    excerpt: "Mengen'den Mudurnu'ya Bolu mutfağının tüm lezzetleri bu festivalde buluşacak.",
    content: "<p>Şehrin önde gelen şefleri, unutulmaya yüz tutmuş yöresel yemekleri hazırlayacak.</p>",
    imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&q=80",
    catSlug: "kultur-sanat",
  },
  {
    title: "Gerede Deri OSB'de Kapasite Artışı",
    slug: "gerede-deri-osb-kapasite-artisi",
    excerpt: "Türkiye'nin deri üretim merkezi Gerede'de Organize Sanayi Bölgesi genişletiliyor.",
    content: "<p>Yeni parselasyon çalışmalarıyla birlikte bölgeye 20 yeni yatırımcı kazandırılması planlanıyor.</p>",
    imageUrl: "https://images.unsplash.com/photo-1530124560676-5f7bc47f271b?w=900&q=80",
    catSlug: "ekonomi",
  }
];

async function main() {
  console.log("🌱 Seed başlatılıyor...");

  // Kategorileri oluştur
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { name: cat.name, slug: cat.slug, color: cat.color, isActive: true },
    });
  }
  console.log(`✅ ${CATEGORIES.length} kategori oluşturuldu`);

  // Demo yazar oluştur
  const author = await prisma.user.upsert({
    where: { email: "editor@boluhaber.com.tr" },
    update: {},
    create: {
      name: "Bolu Haber Editörü",
      email: "editor@boluhaber.com.tr",
      password: "$2b$10$K7L/8Y.M1k2N3o4P5q6R7eOJh2M3n4O5p6Q7r8S9t0U1v2W3x4Y5",
      role: "EDITOR",
    },
  });
  console.log(`✅ Yazar oluşturuldu: ${author.name}`);

  // Haberleri oluştur
  const breakingSlugs = [
    "bolu-altyapi-yatirimi-500-milyon",
    "boluspor-kritik-mac-3-puan",
    "tbmm-bolu-milletvekilleri-kentsel-donusum",
  ];

  for (const news of NEWS) {
    const category = await prisma.category.findUnique({ where: { slug: news.catSlug } });
    if (!category) continue;

    await prisma.newsPost.upsert({
      where: { slug: news.slug },
      update: { isTicker: breakingSlugs.includes(news.slug) },
      create: {
        title: news.title,
        slug: news.slug,
        excerpt: news.excerpt,
        content: news.content,
        imageUrl: news.imageUrl,
        status: PostStatus.PUBLISHED,
        isFeatured: news.isFeatured ?? false,
        isTicker: breakingSlugs.includes(news.slug),
        publishedAt: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)),
        authorId: author.id,
        categoryId: category.id,
      },
    });
  }
  console.log(`✅ ${NEWS.length} haber oluşturuldu`);

  // Site Ayarları — Singleton (id: 1)
  await prisma.siteSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      siteName: "Bolu Haber",
      siteTagline: "Bolu'nun Haber Merkezi",
      siteDescription: "Bolu ve ilçelerinden son dakika haberleri, gündem, ekonomi, spor ve daha fazlası.",
      contactEmail: "haber@boluhaber.com.tr",
      phoneNumber: "0374 000 00 00",
      address: "Tabaklar Mah. Atatürk Cad. No:1, Bolu Merkez",
      facebookUrl: "https://facebook.com/boluhaber",
      twitterUrl: "https://twitter.com/boluhaber",
      instagramUrl: "https://instagram.com/boluhaber",
      youtubeUrl: "https://youtube.com/@boluhaber",
      footerText: "© 2024 Bolu Haber. Tüm hakları saklıdır.",
      showTicker: true,
      showEconomyBar: true,
      showWeatherBar: true,
      showObituary: true,
      adminSlug: "bh-studio",
    },
  });
  console.log("✅ Site ayarları oluşturuldu");

  console.log("🎉 Seed tamamlandı!");
}

main()
  .catch(e => { console.error("❌ Hata:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
