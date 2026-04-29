import Parser from "rss-parser";
import * as cheerio from "cheerio";
import { prisma } from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";

// 1. Kategori Eşleştirme (TRT RSS -> Bolu Haber Category IDs)
// Not: Veritabanındaki kategori ID'lerini kendi projenize göre buraya girmelisiniz.
// Örnek: Ekonomi ID'si 3, Spor ID'si 4, Gündem ID'si 1 olsun.
const RSS_SOURCES = [
  { url: "https://www.trthaber.com/gundem_articles.rss", defaultCategoryId: 1 }, // Gündem
  { url: "https://www.trthaber.com/ekonomi_articles.rss", defaultCategoryId: 3 }, // Ekonomi
  { url: "https://www.trthaber.com/spor_articles.rss", defaultCategoryId: 4 }, // Spor
  { url: "https://www.trthaber.com/dunya_articles.rss", defaultCategoryId: 1 }, // Dünya'yı Gündem veya başka kategoriye bağlayabilirsiniz
  { url: "https://www.trthaber.com/bilim_teknoloji_articles.rss", defaultCategoryId: 7 }, // Teknoloji
  { url: "https://www.trthaber.com/kultur_sanat_articles.rss", defaultCategoryId: 6 }, // Kültür-Sanat
];

const parser = new Parser();

// Gemini Kurulumu
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

/**
 * Belirli bir TRT Haber detay sayfasından makale metnini ve görseli çeker
 */
async function scrapeArticleDetails(url: string) {
  try {
    const res = await fetch(url);
    const html = await res.text();
    const $ = cheerio.load(html);

    // TRT Haber yapısına göre (bu seçiciler sitenin tasarımına göre değişebilir)
    // Makale gövdesi (genelde .news-detail-content, .detail-text veya direkt <p> etiketleri)
    let content = "";
    $(".news-detail-content p, .news-content p, .detail-text p").each((_, el) => {
      content += $(el).text().trim() + "\n\n";
    });

    // Eğer spesifik class'lardan bulamazsa body içindeki genel paragrafları al (fallback)
    if (!content.trim()) {
      $("article p").each((_, el) => {
        content += $(el).text().trim() + "\n\n";
      });
    }

    // Görsel (og:image genelde en sağlıklısıdır)
    const imageUrl = $('meta[property="og:image"]').attr("content") || null;

    return { content: content.trim(), imageUrl };
  } catch (error) {
    console.error(`Scrape Error (${url}):`, error);
    return { content: null, imageUrl: null };
  }
}

/**
 * Haberi Gemini ile Bolu Haber diliyle özgünleştirir
 */
async function rewriteWithGemini(title: string, content: string) {
  if (!genAI) {
    console.warn("GEMINI_API_KEY tanımlı değil. İçerik özgünleştirilmeden kaydedilecek.");
    return { title, content, excerpt: content.substring(0, 150) + "..." };
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `
    Sen "Bolu Haber" adlı profesyonel ve tarafsız bir yerel ve ulusal haber platformunun kıdemli editörüsün.
    Aşağıda sana bir haberin başlığını ve ham metnini vereceğim. Bu haberi Google SEO (kopya içerik cezası yememek için) ve gazetecilik standartlarına uygun olarak yeniden yazmanı istiyorum.
    
    KURALLAR:
    1. Cümle yapılarını değiştir, farklı kelimeler (eşanlamlı) kullan ama haberin ana olgusunu/gerçeğini kesinlikle değiştirme veya yorum katma.
    2. Okuyucuyu çekecek, özgün ve net bir başlık oluştur.
    3. Haberin en can alıcı noktasını anlatan, maksimum 160 karakterlik bir özet (excerpt) yaz.
    4. Haberin içeriğini akıcı paragraflar halinde yaz.
    5. Cevabını SADECE aşağıdaki JSON formatında dön, ekstra hiçbir açıklama veya markdown bloğu (\`\`\`json vb.) kullanma! Sadece saf JSON string'i olsun.
    
    BEKLENEN FORMAT:
    {
      "title": "Özgünleştirilmiş Başlık",
      "excerpt": "Haberi özetleyen 160 karakterlik metin",
      "content": "Yeniden yazılmış akıcı tam metin paragrafları."
    }

    ORİJİNAL BAŞLIK: ${title}
    ORİJİNAL METİN: ${content}
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // Markdown JSON taglerini temizle (eğer Gemini koyarsa)
    const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const data = JSON.parse(cleanJson);
    return data;
  } catch (error) {
    console.error("Gemini Rewrite Error:", error);
    return null;
  }
}

/**
 * Haber Slug Üretici (Benzersiz olmasını sağlar)
 */
function generateSlug(title: string) {
  const trMap: { [key: string]: string } = {
    'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u',
    'Ç': 'c', 'Ğ': 'g', 'İ': 'i', 'Ö': 'o', 'Ş': 's', 'Ü': 'u'
  };
  return title
    .replace(/[çğıöşüÇĞİÖŞÜ]/g, match => trMap[match])
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-") + "-" + Math.floor(Math.random() * 1000);
}

/**
 * Ana Bot Çalıştırma Fonksiyonu
 */
export async function runNewsBot({ limitPerFeed = 1 } = {}) {
  console.log("Haber Botu Başladı...");
  let addedCount = 0;

  try {
    // Tüm sistemde bot'u yayınlayan "Bot" adında bir yazarımız var mı kontrol et, yoksa ilk Admin'i ata
    const author = await prisma.user.findFirst({
      where: { role: "ADMIN" }
    });

    if (!author) throw new Error("Sistemde admin bulunamadı.");

    for (const source of RSS_SOURCES) {
      console.log(`\nRSS Okunuyor: ${source.url}`);
      
      const feed = await parser.parseURL(source.url);
      
      // Her feed'den sadece en yeni N habere bakalım (aşırı yüklenmemek için)
      const itemsToProcess = feed.items.slice(0, limitPerFeed);

      for (const item of itemsToProcess) {
        const link = item.link;
        if (!link) continue;

        // 1. Bu haber daha önce eklendi mi kontrol et
        const existing = await prisma.newsPost.findUnique({
          where: { originalUrl: link }
        });

        if (existing) {
          console.log(`Atlandı (Zaten var): ${item.title}`);
          continue;
        }

        // 2. Detay Sayfasını Kazı (Scrape)
        console.log(`Detay çekiliyor: ${item.title}`);
        const { content: scrapedContent, imageUrl } = await scrapeArticleDetails(link);

        if (!scrapedContent || scrapedContent.length < 100) {
          console.log(`Atlandı (İçerik çok kısa veya okunamadı): ${link}`);
          continue;
        }

        // 3. Gemini ile Özgünleştir
        console.log(`Gemini'ye gönderiliyor...`);
        const rewritten = await rewriteWithGemini(item.title || "", scrapedContent);

        const finalTitle = rewritten ? rewritten.title : item.title;
        const finalContent = rewritten ? rewritten.content : scrapedContent;
        const finalExcerpt = rewritten ? rewritten.excerpt : item.contentSnippet?.substring(0, 150);

        const slug = generateSlug(finalTitle || "haber");

        // 4. Veritabanına "Taslak" Olarak Kaydet
        await prisma.newsPost.create({
          data: {
            title: finalTitle || "Başlıksız Haber",
            slug: slug,
            content: finalContent,
            excerpt: finalExcerpt,
            imageUrl: imageUrl,
            originalUrl: link, // Kopya kontrolü için
            status: "DRAFT",   // Taslak olarak kaydet (editör onaylayacak)
            authorId: author.id,
            categoryId: source.defaultCategoryId,
          }
        });

        addedCount++;
        console.log(`✅ TASLAK OLARAK EKLENDİ: ${finalTitle}`);
        
        // Gemini API limitlerine takılmamak için araya bekleme süresi koyalım
        await new Promise(res => setTimeout(res, 2000));
      }
    }

    console.log(`\nHaber Botu Tamamlandı. ${addedCount} yeni haber taslağı eklendi.`);
    return { success: true, count: addedCount, message: `${addedCount} yeni haber taslaklara eklendi` };
  } catch (error) {
    console.error("News Bot Error:", error);
    return { success: false, error };
  }
}

