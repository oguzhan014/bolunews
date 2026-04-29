# 🗺️ Bolu Haber — Admin Paneli (BH-Studio) Yol Haritası

> **Kural:** Her satır, her blok, her widget admin panelinden değiştirilebilir olacak.  
> **Yöntem:** Karmaşık şeyler küçük fazlara bölünür. Her faz bağımsız çalışır, bir sonrakini bekletmez.

---

## Mevcut Durum (Frontend ✅)

| Alan | Durum | Notlar |
|---|---|---|
| Anasayfa (SSR) | ✅ Canlı | DB'den paralel sorgu |
| Hero Slider | ✅ Canlı | İlk 8 haber |
| Section Blokları | ✅ Canlı | Kategori bazlı |
| Karma Haber Akışı | ✅ Canlı | Son 12 haber |
| Haber Detay Sayfası | ✅ Canlı | 8+4 grid, TipTap HTML |
| Kategori Sayfası | ✅ Canlı | Dinamik [categorySlug] |
| Ticker (Son Dakika) | ✅ DB'den | `isTicker` alanı |
| Nav Menüsü | ✅ DB'den | `Category` tablosu |
| Site Ayarları | ✅ DB'de | `SiteSetting` modeli |
| Vefat İlanları | ⚠️ Statik | `Obituary` modeli var, UI statik |
| Sidebar Widget'lar | ⚠️ Kısmen | Most Read DB, hava/döviz statik |
| Giriş Sistemi | ⚠️ UI var | NextAuth kurulu ama tam akış yok |

---

## FAZ 1 — Giriş Kapısı + Admin Layout + Dashboard
> **Zorluk:** Orta | **Tahmini Süre:** 1 Seans  
> **Hedef:** Panele girebilmek ve ne durumda olduğumuzu görmek

### 1.1 Auth Akışı (Giriş/Çıkış)
- [ ] `/giris` sayfası — kurumsal, sade login formu (email + şifre)
- [ ] NextAuth credentials provider tam akışı
- [ ] Başarılı girişte `/bh-studio` yönlendirmesi
- [ ] Hatalı girişte toast mesajı

### 1.2 Middleware — Rota Koruması
- [ ] `/bh-studio/**` → sadece `ADMIN` veya `EDITOR` rolündeki kullanıcılar
- [ ] Yetkisiz erişimde `/giris?callbackUrl=...` yönlendirmesi
- [ ] `middleware.ts` düzenlenmesi

### 1.3 Admin Layout (BH-Studio Shell)
- [ ] Koyu temalı (`#0f1117` arka plan) profesyonel shell
- [ ] Sol Sidebar navigasyonu:
  ```
  📊 Dashboard
  ─────────────
  📰 Haberler
     └── Tüm Haberler
     └── Yeni Haber Ekle
  📂 Kategoriler
  🕊️ Vefat İlanları
  🏠 Anasayfa Düzeni
  ⚙️ Site Ayarları
  ─────────────
  👤 [Kullanıcı Adı]
  🚪 Çıkış Yap
  ```
- [ ] Üst bar: Breadcrumb + Kullanıcı avatarı + Çıkış butonu
- [ ] Mobil hamburger menü

### 1.4 Dashboard (Ana Ekran)
- [ ] İstatistik kartları (DB'den canlı):
  - Toplam Yayınlanan Haber
  - Bu Hafta Eklenen Haber
  - Aktif Kategori Sayısı
  - Yayındaki Vefat İlanı
  - Son Dakika (Ticker) Haber Sayısı
  - En Çok Okunan Haber (başlık + görüntülenme)
- [ ] Son 5 eklenen haber listesi (mini tablo)
- [ ] Hızlı erişim butonları: "Yeni Haber Ekle", "Son Dakikayı Yönet"

---

## FAZ 2 — Haber Yönetimi (En Kritik Faz)
> **Zorluk:** Yüksek | **Tahmini Süre:** 1-2 Seans  
> **Hedef:** Gerçek haber girebilmek, düzenleyebilmek

### 2.1 Haber Listesi
- [ ] Tablo görünümü: Başlık | Kategori | Durum | Tarih | İşlemler
- [ ] Durum filtresi: Yayında / Taslak / Arşivlendi
- [ ] Kategori filtresi (dropdown)
- [ ] Arama (başlığa göre)
- [ ] Sayfalama (pagination) — 20 haber/sayfa
- [ ] Hızlı eylemler: Düzenle / Arşivle (soft delete) / Ön İzleme (yeni sekmede)

### 2.2 Yeni Haber Ekle
**Form Alanları:**
- [ ] **Başlık** (text, zorunlu, slug otomatik üretilir)
- [ ] **Slug** (otomatik + düzenlenebilir)
- [ ] **Spot/Özet** (textarea, detay sayfasındaki kırmızı çizgili alan)
- [ ] **Kategori** (dropdown, DB'den dinamik)
- [ ] **Kapak Görseli** (URL alanı — ilerleyen fazda upload)
- [ ] **Durum** (Taslak / Yayınla)
- [ ] **Son Dakika (Ticker) Yap** toggle
- [ ] **Öne Çıkan Haber** toggle
- [ ] **Yayın Tarihi** (datetime-local, boşsa `now()`)
- [ ] **TipTap Editör** — Haber Gövdesi:
  - Kalın, İtalik, Altı Çizili
  - H2, H3 başlıklar
  - Alıntı kutusu (blockquote)
  - Madde listesi (ul/ol)
  - Resim URL ekleme
  - Bağlantı (link)
  - İçeriği temizle

### 2.3 Haber Düzenleme
- [ ] 2.2 ile aynı form, mevcut veriyle dolu
- [ ] "Değişiklikleri Kaydet" ve "Taslağa Al" butonları
- [ ] Değişiklik yapılmadan çıkılmaya çalışılınca uyarı

### 2.4 Haber Arşivleme
- [ ] Silme yerine `deletedAt = now()` (Soft Delete korunuyor)
- [ ] Arşivlenen haberler listede "Arşivlendi" etiketiyle görünür
- [ ] "Geri Yükle" butonu (deletedAt = null)

---

## FAZ 3 — Yapısal Yönetim (Kategoriler + Anasayfa Düzeni)
> **Zorluk:** Orta | **Tahmini Süre:** 1 Seans  
> **Hedef:** Menüyü, blokları, sıralamayı admin değiştirebilsin

### 3.1 Kategori Yönetimi
- [ ] Kategori listesi: İsim | Slug | Renk | Sıra | Aktif/Pasif | İşlemler
- [ ] Yeni Kategori: İsim, Slug (otomatik), Renk seçici (#hex), Açıklama
- [ ] Kategori düzenle
- [ ] Sıralama (▲▼ butonları) → `order` alanı → **nav menüsü otomatik güncellenir**
- [ ] Aktif/Pasif toggle → pasif kategoriler nav'dan düşer

### 3.2 Anasayfa Blok Düzeni
> Anasayfadaki her section (Bolu Haberleri, Gündem, Ekonomi vb.) admin'den yönetilecek

- [ ] `HomepageBlock` tablosunu aktif et
- [ ] Blok listesi: İsim | Kategori | Sıra | Haber Limiti | Aktif
- [ ] Blok sıralama (▲▼)
- [ ] Her blok için: Hangi kategori, kaç haber gösterilsin, renk
- [ ] Anasayfa `page.tsx` HomepageBlock tablosundan okunsun

### 3.3 Hero Slider Yönetimi
- [ ] "Slider'a Ekle" / "Slider'dan Çıkar" toggle (isFeatured alanı)
- [ ] Slider'daki haberler listesi (maksimum 8)
- [ ] Slider sırası (order)

---

## FAZ 4 — Widget'lar ve Site Ayarları
> **Zorluk:** Düşük-Orta | **Tahmini Süre:** 1 Seans  
> **Hedef:** Sidebardan footer'a her metin admin'den değişsin

### 4.1 Vefat İlanları Yönetimi
- [ ] İlan listesi: İsim | İlçe | Tarih | Aktif
- [ ] Yeni İlan: İsim, İlçe (enum dropdown), Ölüm Tarihi, Cenaze Yeri/Saati, Açıklama, Fotoğraf URL
- [ ] İlan düzenle / pasife al
- [ ] Frontend: Sidebar'daki vefat ilanları artık DB'den gelsin (şu an statik)

### 4.2 Son Dakika Ticker Yönetimi
- [ ] Mevcut `isTicker = true` haberler listesi
- [ ] Herhangi bir haberi "Son Dakika Yap" / "Kaldır" butonu
- [ ] Ticker sırası (hangi haber önce)

### 4.3 Site Ayarları Formu
- [ ] **Genel:** Site Adı, Slogan, Açıklama, İletişim Email, Telefon, Adres
- [ ] **Sosyal Medya:** Facebook, Twitter, Instagram, YouTube URL'leri
- [ ] **Footer:** Footer metin
- [ ] **Widget Kontrolleri:** Ticker göster/gizle, Hava durumu göster/gizle, Vefat ilanı göster/gizle toggle'ları
- [ ] "Değişiklikleri Kaydet" → `SiteSetting` tablosu güncellenir → **anasayfa otomatik yansıtır**

---

## FAZ 5 — Gelişmiş (İleride)
> **Zorluk:** Yüksek | **Öncelik:** Düşük  
> Temel sistemler oturduğunda eklenecek

### 5.1 Reklam Yönetimi
- [ ] `Advertisement` tablosundan reklam yönetimi
- [ ] Pozisyon bazlı: Header, Sidebar Top, Sidebar Mid, İçerik İçi
- [ ] Başlangıç/Bitiş tarihi, tıklanma sayacı

### 5.2 Kullanıcı Yönetimi
- [ ] Kullanıcı listesi: İsim | Email | Rol | Kayıt Tarihi
- [ ] Rol değiştirme (USER → EDITOR → ADMIN)
- [ ] Hesap devre dışı bırakma

### 5.3 Medya Yönetimi
- [ ] Görsel yükleme (şu an URL ile çalışıyor)
- [ ] Lokal storage veya Cloudinary/S3 entegrasyonu

### 5.4 Analitik Dashboard
- [ ] Haftalık/aylık haber görüntülenme grafikleri
- [ ] Kategori bazlı popülerlik
- [ ] En çok paylaşılan haberler

---

## Teknik Altyapı Notları

### Kullanılacak Araçlar
| İhtiyaç | Araç | Durum |
|---|---|---|
| Auth | NextAuth v5 | ✅ Kurulu |
| DB | Prisma + PostgreSQL | ✅ Kurulu |
| Rich Text | TipTap | Kurulacak (Faz 2) |
| Form Yönetimi | React Hook Form | Kurulacak (Faz 2) |
| Toast/Bildirim | react-hot-toast | Kurulacak (Faz 1) |
| Tablo | Native HTML table | Faz 2 |
| Drag-Drop (Sıralama) | opsiyonel | Faz 3 (önce ▲▼ buton) |

### API Yapısı
```
POST   /api/admin/news          → Haber oluştur
GET    /api/admin/news          → Haber listesi
PUT    /api/admin/news/[id]     → Haber güncelle
DELETE /api/admin/news/[id]     → Soft delete

POST   /api/admin/categories    → Kategori oluştur
PUT    /api/admin/categories/[id] → Güncelle

PUT    /api/admin/settings      → Site ayarlarını kaydet

POST   /api/admin/obituaries    → Vefat ilanı ekle
```

### Klasör Yapısı
```
app/
├── bh-studio/
│   ├── layout.tsx          ← Admin shell (sidebar + header)
│   ├── page.tsx            ← Dashboard
│   ├── haberler/
│   │   ├── page.tsx        ← Haber listesi
│   │   ├── yeni/
│   │   │   └── page.tsx    ← Yeni haber + TipTap
│   │   └── [id]/
│   │       └── page.tsx    ← Haber düzenle
│   ├── kategoriler/
│   │   └── page.tsx
│   ├── vefat-ilanlari/
│   │   └── page.tsx
│   ├── anasayfa-duzen/
│   │   └── page.tsx
│   └── ayarlar/
│       └── page.tsx
├── api/
│   └── admin/
│       ├── news/
│       ├── categories/
│       ├── settings/
│       └── obituaries/
```

---

## Başlangıç Sırası

```
✅ Frontend tamamlandı
⬜ FAZ 1: Auth + Layout + Dashboard   ← BURADAN BAŞLIYORUZ
⬜ FAZ 2: Haber Yönetimi + TipTap
⬜ FAZ 3: Kategoriler + Anasayfa Düzeni
⬜ FAZ 4: Widget'lar + Site Ayarları
⬜ FAZ 5: Gelişmiş (ileride)
```

> **İlk hedef:** Panele girebilmek, dashboard'u görmek ve ilk gerçek haberi TipTap ile girebilmek.
