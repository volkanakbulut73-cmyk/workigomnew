# Workigom

1. Proje Genel Bakış

Workigom, kullanıcıların yemek kartı bakiyelerini paylaşmalarını veya yemek kartı olmayan kullanıcıların paylaşılan bu yemek kartlarıyla indirimli yemek yemelerini sağlayan, ayrıca bir takas pazarı sunan bir platformdur. Veritabanı Yapısı (Supabase)

2. Uygulama, veri saklama ve kimlik doğrulama için Supabase kullanır.

## 🗄️ SUPABASE TABLOLARI VE AÇIKLAMALAR 

### `transactions` — Yemek Kartı Paylaşma İşlemleri Tablosu
**Açıklama:**
`transactions` tablosu, uygulamadaki yemek kartı paylaşma veya destekleme işlemlerinin tüm yaşam döngüsünü izlemek ve kaydetmek için kullanılır. Her satır bir işlemi (transaction) temsil eder ve işlemin başlatılmasından tamamlanmasına kadar olan meta veriyi, taraf bilgilerini, tutarı ve doğrulama verilerini içerir.

**Tablonun Amacı:**
* Kullanıcıların başlattığı talepleri (seeker) ve bu talepleri destekleyen/ödeyen kullanıcıları (supporter) ilişkilendirerek transfer/ödeme mantığını modellemek.
* İşlemin durumunu ve zamanlamasını izleyerek uygulama akışlarını (onay, QR doğrulama, tamamlama, iptal vb.) kontrol etmek.
* İşlem maliyeti, destek yüzdesi ve QR tabanlı doğrulama gibi operasyonel verileri saklamak.

**Kolonlar — Detaylı Açıklama ve Kullanım Notları:**
*   **`id` (uuid):** Her işlemin benzersiz kimliği. Varsayılan `gen_random_uuid()`. Primary key.
*   **`seeker_id` (uuid):** İşlemi başlatan (talep eden) kullanıcının ID'si. `auth.users` ile ilişkili. (NOT NULL). RLS: `seeker_id = auth.uid()`.
*   **`supporter_id` (uuid):** İşlemi destekleyen veya ödemeyi yapan kullanıcı. Destekçi yoksa NULL olabilir.
*   **`amount` (numeric(12,2)):** İşlem tutarı (para değeri). Kısıt: `CHECK (amount >= 0)`.
*   **`listing_title` (text):** İşlemle ilişkili açıklayıcı başlık / ilan başlığı.
*   **`status` (text):** İşlemin durumu. Geçerli değerler: `pending`, `waiting-supporter`, `waiting-cash-payment`, `cash-paid`, `qr-uploaded`, `completed`, `cancelled`, `dismissed`.
*   **`support_percentage` (integer):** Supporter tarafından üstlenilen yüzdelik pay (0–100). Kısıt: `CHECK (support_percentage >= 0 AND support_percentage <= 100)`.
*   **`qr_url` (text):** İşleme ait QR kodu ya da doğrulama görselinin depolandığı URL.
*   **`created_at` (timestamptz):** Oluşturulma zamanı. Varsayılan `now()`.
*   **`city` (text):** İşlemin oluşturulduğu il.
*   **`district` (text):** İşlemin oluşturulduğu ilçe.
*   **`expiry_date` (timestamptz):** İlanın geçerlilik süresi (Default: +30 gün).
*   **`listing_id` (text):** Otomatik üretilen benzersiz işlem numarası (REQ-XXXX).

> ⛔ **ÖNEMLİ: `qr_uploaded_at` ve `completed_at` sütunları veritabanında MEVCUT DEĞİLDİR. Bu alanlara yazma/okuma işlemi yapılmamalıdır (PGRST204 hatasına neden olur).**

**Güvenlik / RLS Politikaları (KESİNLEŞTİRİLMİŞ — 10 Nisan 2026):**

> ⛔ **KRİTİK UYARI: BU POLİTİKALAR KESİNLEŞTİRİLMİŞTİR. HİÇBİR KOŞULDA DEĞİŞTİRİLMEMELİ, SİLİNMEMELİ VEYA YENİDEN YAZILMAMALIDIR. Bu yapılandırma Web ve Mobile platformlarının ortak veritabanı üzerinde sorunsuz çalışmasını sağlayan tek doğru konfigürasyondur. Müdahale edilmesi durumunda her iki platformda da talep görünürlüğü, admin onay akışı ve iptal mekanizması BOZULUR.**

*   **SELECT — `"Islemleri Goruntuleme"`:**
    ```sql
    CREATE POLICY "Islemleri Goruntuleme" ON public.transactions
      FOR SELECT USING (
        auth.uid() = seeker_id
        OR auth.uid() = supporter_id
        OR status = 'waiting-supporter'
        OR EXISTS (
          SELECT 1 FROM public.profiles
          WHERE id = auth.uid() AND role = 'admin'
        )
      );
    ```
    **Açıklama:** Kullanıcılar kendi taleplerini (`seeker_id`) ve destekledikleri talepleri (`supporter_id`) görebilir. `waiting-supporter` statüsündeki talepler herkes tarafından görülür (eşleşme havuzu). Admin rolündeki kullanıcılar **tüm** talepleri (pending dahil) görebilir.

*   **INSERT — `"Talep Olusturma"`:**
    ```sql
    CREATE POLICY "Talep Olusturma" ON public.transactions
      FOR INSERT WITH CHECK (auth.uid() = seeker_id);
    ```

*   **UPDATE — `"Talep Guncelleme"`:**
    ```sql
    CREATE POLICY "Talep Guncelleme" ON public.transactions
      FOR UPDATE USING (
        auth.uid() = seeker_id
        OR auth.uid() = supporter_id
        OR (supporter_id IS NULL AND status = 'waiting-supporter')
        OR EXISTS (
          SELECT 1 FROM public.profiles
          WHERE id = auth.uid() AND role = 'admin'
        )
      ) WITH CHECK (
        auth.uid() = seeker_id
        OR auth.uid() = supporter_id
        OR EXISTS (
          SELECT 1 FROM public.profiles
          WHERE id = auth.uid() AND role = 'admin'
        )
      );
    ```
    **Açıklama:** Taraflar kendi işlemlerini güncelleyebilir. Destekçisi olmayan `waiting-supporter` talepleri herkes tarafından kabul edilebilir. Admin rolündeki kullanıcılar tüm talepleri güncelleyebilir (onay/red).

### 🔄 Talep Yaşam Döngüsü (Transaction Lifecycle)

> ⛔ **BU AKIŞ KESİNLEŞTİRİLMİŞTİR. DEĞİŞTİRİLMEMELİDİR.**

```
Kullanıcı talep oluşturur (Web veya Mobile)
        │
        ▼
   status = 'pending'  ←── Kullanıcı sadece kendi talebini görür
        │
        ▼
   Admin Paneli (SENTINEL) → "Onay Vitrini"nde görünür
        │
   ┌────┴────┐
   │ ONAYLA  │  REDDİ
   ▼         ▼
 'waiting-supporter'   'dismissed'
   │
   ▼
  Tüm kullanıcılar Talepler sayfasında görür (eşleşme havuzu)
   │
   ▼
  Supporter kabul eder → 'waiting-cash-payment'
   │
   ▼
  Seeker ödeme yapar → 'cash-paid'
   │
   ▼
  Supporter QR yükler → 'qr-uploaded'
   │
   ▼
  Seeker onaylar → 'completed' ✅
```

### 🚫 İptal Davranışı (Cancel Differentiation)

> ⛔ **BU MANTIK KESİNLEŞTİRİLMİŞTİR. DEĞİŞTİRİLMEMELİDİR.**

| Kim İptal Etti | Sonuç | Açıklama |
|----------------|-------|----------|
| **Seeker** (talep sahibi) | `status → 'cancelled'` | Talep kalıcı olarak iptal olur |
| **Supporter** (destekçi) | `status → 'waiting-supporter'`, `supporter_id → null` | Talep havuza geri döner, başka supporter aranır |

### 📡 Tracker Mimarisi (Web & Mobile Ortak)

> ⛔ **BU MİMARİ KESİNLEŞTİRİLMİŞTİR. DEĞİŞTİRİLMEMELİDİR.**

**Realtime Güncelleme Stratejisi (Çift Katmanlı + Polling):**

Her iki platform da Tracker ekranında aynı üç mekanizmayı **eş zamanlı** kullanır:

| # | Mekanizma | Açıklama |
|---|-----------|----------|
| 1 | **postgres_changes** | Supabase Realtime Replication açıksa `UPDATE` eventleri anında dinler |
| 2 | **broadcast** | `transaction_updated` event'ini dinler (karşı tarafın tetiklediği sinyaller) |
| 3 | **3s polling** | `setInterval(fetchTransaction, 3000)` — garanti güncelleme (Realtime kapalı olsa bile çalışır) |

**Veri Çekme (`getTransactionById`):**
*   `.maybeSingle()` kullanılır (`.single()` DEĞİL). Çünkü `.single()` sonuç yoksa `406 Not Acceptable` hatası fırlatır.
*   Nested profil verileri join ile çekilir: `seeker:profiles!seeker_id(full_name), supporter:profiles!supporter_id(full_name)`

**Var Olmayan Sütunlara Yazma Yasağı:**
*   `qr_uploaded_at` ve `completed_at` sütunları DB'de **mevcut değildir**. Bu alanlara yazma girişimi `PGRST204` hatasına neden olur.
*   Status güncellemelerinde sadece `status` + desteklenen alanlar (ör. `qr_url`) kullanılır.

________________________________________

### `transactions_archive` — Tamamlanmış İşlemler Arşivi
**Açıklama:**
Tamamlanan, iptal edilen veya reddedilen talepler otomatik olarak bu tabloya kopyalanır. Admin panelindeki "Operasyon Geçmişi" bölümü veriyi bu tablodan çeker.

> ⛔ **BU TABLO VE TRİGGER KESİNLEŞTİRİLMİŞTİR. DEĞİŞTİRİLMEMELİDİR.**

**Otomatik Arşivleme Mekanizması:**
*   `transactions` tablosunda bir kayıt `completed`, `cancelled` veya `dismissed` statüsüne geçtiğinde, `trg_archive_transaction` trigger'ı otomatik olarak `transactions_archive` tablosuna kopyalar.
*   Aynı ID tekrar arşivlenirse `ON CONFLICT` ile güncellenir (duplicate oluşmaz).

**Kolonlar:**
*   `transactions` tablosuyla aynı yapıda + ek `archived_at` (timestamptz) sütunu.

**RLS Politikası — `"Arsiv Goruntuleme"`:**
```sql
CREATE POLICY "Arsiv Goruntuleme" ON public.transactions_archive
  FOR SELECT USING (
    auth.uid() = seeker_id
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
```

**SQL Referans Dosyası:** `database/create_transactions_archive.sql`

________________________________________

### `channel_messages` — Kanal Mesajları Tablosu
**Açıklama:**
Uygulamanın gerçek zamanlı iletişim (kanal/chat) sistemi için gönderilmiş tüm broadcast/mesaj verilerini saklar.

**Tablonun Amacı:**
Kanallara gönderilen mesajların kalıcı kaydını tutmak, arşivleme, moderasyon ve broadcast.

**Beklenen Sütunlar:**
*   **`id` (uuid):** Primary key.
*   **`channel` (text):** Mesajın gönderildiği kanal/topic (ör. `room:123:messages`). (NOT NULL).
*   **`sender_id` (uuid):** Mesajı gönderen kullanıcının ID'si (NOT NULL).
*   **`event` (text):** Mesaj türü (ör. `message_created`, `system`).
*   **`payload` (jsonb):** Mesaj içeriği (text, attachments, vb.).
*   **`is_system` (boolean):** Sistem tarafından gönderilmiş mesaj mı?
*   **`created_at` (timestamptz):** Gönderilme zamanı.

________________________________________

### `kv_store_07936b35` — Key-Value Depolama Tablosu
**Açıklama:**
Uygulama içinde küçük yapılandırma, önbellek, tekil anahtar-değer çiftleri veya durumu (state) saklamak için kullanılan bir KV tablosudur.

**Beklenen Sütunlar:**
*   **`key` (text):** Unique anahtar.
*   **`value` (jsonb):** Anahtarın değeri.
*   **`namespace` (text):** Kapsam sınırlaması, örneğin aynı `key` farklı `namespace`'ler içinde kullanılabilir.
*   **`ttl` (timestamptz):** Geçerlilik süresi (expire).

________________________________________

### `messages` — Mesajlar (Genel Mesajlaşma) Tablosu
**Açıklama:**
Tekil 1:1 ya da genel uygulama içi mesajlaşma (örn. direkt mesajlar) saklanır. 

**Beklenen Sütunlar:**
*   **`id` (uuid):** Primary key.
*   **`conversation_id` (uuid):** Konuşma id referansı (opsiyonel).
*   **`sender_id` (uuid):** Gönderen.
*   **`recipient_id` (uuid) / `recipient_group` (jsonb):** Alıcı(lar).
*   **`content` (text) / `payload` (jsonb):** Mesaj metni veya objesi.
*   **`read_at` (timestamptz):** Okuma zamanı.
*   **`is_deleted` (boolean):** Soft delete mekanizması için.

________________________________________

### `notifications` — Bildirimler Tablosu
**Açıklama:**
Uygulama içi, push veya e-posta bildirimlerini saklar. 

**Beklenen Sütunlar:**
*   **`id` (uuid)**
*   **`user_id` (uuid):** Hedef kullanıcı (NOT NULL).
*   **`type` (text):** Bildirim cinsi (ör. `new_message`).
*   **`payload` (jsonb):** Bildirim verisi (title, body).
*   **`channel` (text):** Gönderim kanalı (`'push' | 'email' | 'in_app'`).
*   **`status` (text):** Durum (`'pending'`, `'sent'`, `'delivered'`, `'failed'`).
*   **`read_at` (timestamptz):** Görülme zamanı.

________________________________________

### `profiles` — Kullanıcı Profilleri Tablosu
**Açıklama:**
`auth.users` tablosuna bağlı kullanıcıya dair profil bilgilerini (ad, soyad, avatar, bio) tutar.

**Beklenen Sütunlar:**
*   **`id` (uuid):** `auth.users.id` (Primary Key).
*   **`full_name` (text), `display_name` (text)**
*   **`avatar_url` (text)**
*   **`bio` (text)**
*   **`role` (text):** Opsiyonel, kullanıcı yetki seviyesi.
*   **`preferences` (jsonb):** Özel ayarları.

________________________________________

### `role_grantors` — Rol Yetkilendirenler Tablosu
**Açıklama:**
Kimin kime hangi rolü atayabildiğini takip eder.

**Beklenen Sütunlar:**
*   **`id` (uuid)**
*   **`granter_id` (uuid):** Yetkiyi veren.
*   **`grantee_id` (uuid):** Yetkiyi alan.
*   **`role` (text):** Atanan rol.
*   **`scope_type` (text) / `scope_id` (uuid):** Rolün kısıtlandığı alan.

________________________________________

### `swap_listings` — Takas/Paylaşım İlanları Tablosu
**Açıklama:**
Kullanıcıların takas veya değiş tokuş yapabileceği pazar yeri ilanlarını tutar.

**Beklenen Sütunlar:**
*   **`id` (uuid)**
*   **`owner_id` (uuid):** İlan sahibi (NOT NULL).
*   **`title` (text), `description` (text)**
*   **`price` (numeric) / `trade_for` (jsonb):** İstenen/teklif edilen bedel.
*   **`status` (text):** `'active', 'pending', 'completed', 'rejected', 'expired'`.
*   **`images` (jsonb):** Görsel URL'leri.
*   **`expiry_date` (timestamptz):** İlanın geçerlilik süresi (Default: +30 gün).
*   **`listing_id` (text):** Otomatik üretilen benzersiz ilan numarası (WRK-XXXX).

________________________________________

### `transactions_archive` — İşlemler Arşiv Tablosu
**Açıklama:**
`transactions` tablosundaki artık değişmeyecek, tamamlanmış ve arşivlenmesi gereken kayıtların taşındığı ve uygulamanın hızını koruyan ana arşiv tablosu. `archived_at` alanı da barındırır.

________________________________________

### `user_roles` — Kullanıcı Rolleri Tablosu
**Açıklama:**
Hangi kullanıcının sistem içinde hangi RBAC (Role-Based Access Control) yetkilendirmelerine (`'admin'`, `'moderator'`, `'user'`) sahip olduğunu işaretler. Tablo içi duplicate rollerin oluşması engellenmelidir.



## 🚀 Kullanılan Teknolojiler

Proje, modern ve yüksek performanslı bir frontend stack'i ile geliştirilmiştir:

- **React (v19)**: Kullanıcı arayüzü kütüphanesi.
- **Vite & TypeScript**: Hızlı geliştirme ortamı ve tip güvenliği.
- **Tailwind CSS (v4)**: Utility-first CSS framework'ü ile modern ve esnek tasarım.
- **Framer Motion**: Akıcı, modern sayfa geçişleri ve mikro-animasyonlar.
- **Lucide React**: Tutarlı ve temiz ikon seti.
- **React Router DOM**: İstemci tarafı sayfa yönlendirmeleri (SPA mimarisi).
- **Supabase**: Backend-as-a-Service (BaaS) çözümü. Veritabanı, kimlik doğrulama (Auth) ve gerçek zamanlı özellikler için.
- **Canvas Confetti**: Başarılı işlemlerde (örn. talep oluşturma, kayıt olma) kullanıcıyı tebrik eden kutlama efektleri.
- **Vercel**: Uygulama dağıtımı ve Edge Functions (Gemini Bot entegrasyonu için).

## 📂 Sayfalar ve Kullanımı

Uygulama, temel olarak herkese açık sayfalar ve sadece giriş yapmış kullanıcıların görebildiği özel sayfalar (Private Routes) olarak ikiye ayrılır.

### Genel Sayfalar (Public)
*   **Açılış Sayfası (Landing - `/`)**: Uygulamanın ne işe yaradığını, nasıl çalıştığını anlatan modern ve etkileşimli tanıtım sayfası.
*   **Giriş Yap (`/login`)**: Mevcut kullanıcıların sisteme giriş yapmasını sağlayan güvenli sayfa.
*   **Kayıt Ol (`/register`)**: Yeni kullanıcıların platforma katılması için kayıt formu.

### Özel Sayfalar (App / Private Routes)
Bu sayfalara erişmek için kullanıcının sisteme giriş yapmış olması gerekir. Sol menülü veya alt bar tasarımlı ortak bir Layout (`/app`) üzerinden sunulur.

*   **Ana Sayfa (Dashboard - `/app`)**: Kullanıcının uygulamaya girdiğinde karşılaştığı özet ekran.
*   **Talepler (`/app/talepler`)**: Kullanıcıların mevcut taleplerini listelediği ve yönettiği sayfa. Sadece "Aktif" talepler listelenir.
    *   **Talep Oluştur (`/app/talepler/create`)**: Yeni bir talep göndermek için kullanılan gelişmiş form. Otomatik `REQ-ID` ataması yapılır.
    *   **Tracker (`/app/tracker/:id`)**: Taleplerin veya işlemlerin durumunu tam ekranda (Layout olmadan) canlı olarak takip etme ekranı.
*   **Profil (`/app/profile`)**: Kullanıcının kendi bilgilerini, hesap ayarlarını ve istatistiklerini görüntüleyip güncellediği sayfa.
*   **Pazar & Takas (Market - `/app/market`)**: Kullanıcıların ürün veya hizmetlerini takas (swap) için listelediği platform. "İlanlarım" sekmesinde süresi dolan ilanlar için **"Yinele" (Renew)** butunu ile +30 gün uzatma imkanı sunulur.
    *   **Takas İlanı Oluştur (`/app/market/create`)**: Pazar yerine yeni bir takas ilanı eklemek için kullanılan form. Otomatik `WRK-ID` ataması yapılır.
    *   **Takas Detay (`/app/market/:id`)**: Seçili takas ilanının tüm detaylarını gösteren sayfa.
*   **Mesajlar (`/app/messages` & `/app/messages/:thread_id`)**: Kullanıcıların kendi aralarında özel ve gerçek zamanlı mesajlaşmasını sağlayan iletişim modülü.
*   **Bildirimler (`/app/notifications`)**: Yeni mesajlar, talep güncellemeleri veya sistem duyuruları için bildirim merkezi ekranı.
*   **Muhabbet (`/app/muhabbet`)**: Eğlenceli ve güvenli bir gerçek zamanlı sohbet mekanıdır.
    *   **Çift Odalı Sistem**: Gelişmiş "Global Kanal" ve kullanıcı isimlerine çift tıklayarak açılan "Özel Sohbet" (Private Room) desteği. Üst bar üzerinden odalar arası hızlı geçiş yapılabilir.
    *   **Sohbet Geçmişi ve Oturum Koruması**: Uygulama içi sekme ve sayfa geçişlerinde sohbet geçmişi, aktif odalar ve özel oda bağlantıları `sessionStorage` mekanizması ile güvende tutulur. Uygulama içinde sayfa değiştirseniz dahi sohbetiniz silinmez. Kullanıcı uygulamadan güvenli çıkış (Log out) yaptığında sohbet geçmişi ve oturum verileri tamamen temizlenir.
    *   **Anlık (Ephemeral) Medya**: Tıpkı Snapchat gibi, sekme tamamen yenilendiğinde veya sohbetten kasıtlı olarak çıkıldığında kaybolan medya paylaşımı.
        *   **Görseller**: Canvas API ile istemci tarafında sıkıştırılmış maks. 400px genişliğinde görüntüler anlık yayınlanır (Lightbox destekli Neon tasarım).
        *   **Sesli Mesaj**: MediaRecorder entegrasyonu ile mikrofon üzerinden 15 saniyelik kaydedilen ses paketleri doğrudan yayınlanır. Veritabanına (Storage veya Tablolara) hiçbir medya verisi kaydedilmez.
    *   **Yapay Zeka Asistanı**: Global kanalda `@workigom` veya `/workigom` yazarak anında Gemini tabanlı sohbet robotunu çağırabilirsiniz.

---

### 🌍 Muhabbet (Global & Private Chat) Kapsamlı Çapraz Platform Şablonu

> ⛔ **YAPAY ZEKA KURULUM REHBERİ:** Sıfırdan bir AI'ın bu iletişimi Web ve Mobil arasında senkronize inşa edebilmesi için GEREKEN TEK KESİN KILAVUZDUR. Çapraz platform yapısını bozmamak için bu kurallara birebir uyulmalıdır.

#### 1. Sesli Mesajlaşma (Voice Audio) Altyapısı
Sorunsuz bir Web ve Mobil ses iletişimi için kayıt, kodlama ve Base64 transformasyon süreçleri aşağıdaki standartta olmalıdır:

*   **Mobil Kayıt Şifrelemesi (Codec Standartı)**:
    iOS ve Android tarafında `expo-av` kullanılırken **KESİNLİKLE** `Audio.RecordingOptionsPresets.HIGH_QUALITY` kullanılmalıdır. Bu ayar, sesin evrensel `.m4a` (AAC Codec / MPEG-4 Container) formatında olmasını zorunlu kılar. Eğer `LOW_QUALITY` kullanılırsa, Android sistemi sesi `.3gp (AMR)` yapısında kaydeder. Safari, Edge ve Chrome bu yapıyı reddedeceği için Web'deki Audio Player `0:00` kilitli (pasif) kalır.

*   **Lokal Fiziksel Dosyayı Base64'e Çevirme (Mobile -> Web Taşıma)**:
    React Native üzerinde `fetch(uri).blob()` yöntemi lokal `file://` dosyalarında eksik bayt okuması/bozulma (corruption) yaratır. Ses, **EXPO SDK 54 uyumlu olarak** sadece `expo-file-system/legacy` modülü kullanılarak çevrilmelidir:
    ```typescript
    import * as FileSystem from 'expo-file-system/legacy';
    
    // fetch kullanılmadan, doğran native olarak pure Base64 elde et:
    const base64Data = await FileSystem.readAsStringAsync(uri, {
      encoding: 'base64', // Literal string (EncodingType.Base64 null exception hatasını önler)
    });
    ```

*   **MIME-Type Başlığı Entegrasyonu (Ağ Taşıma Modeli)**:
    Okunan saf Base64 metni yayın kanalına iletilmeden önce string interpolasyonuyla evrensel Web standardı HTML5 başlığıyla sarmalanmalıdır:
    ```typescript
    const base64Audio = `data:audio/mp4;base64,${base64Data}`; 
    // audio/m4a veya application/octet-stream YERİNE %100 Web uyumu için audio/mp4 kullanılmalıdır.
    ```

#### 2. Ephemeral (Geçici) Özel Oda ve UX Davranış Kuralları
Supabase `public-chat` yayın kanalı üzerinden veritabanına KAYDEDİLMEDEN çalışan (anlık) özel odalardaki yayın standartları:

*   **Davet Şeması (Broadcast Payload)**:
    Çift tıklandığında yayın kanalına gönderilen JSON şablonu:
    ```json
    { "type": "broadcast", "event": "private_invite", "payload": { "targetId": "uuid", "inviter": { "id": "uuid", "name": "user" } } }
    ```
*   **Otomatik Sekme Atlama (Auto-Switch) Kesinlikle Yasaktır (UX İlkesi)**:
    Hedef kullanıcı bir `private_invite` paketi aldığında, State Container (`setJoinedRooms`, `unreadRooms`) üzerinden oda belleğe/arka plana eklenir. Fakat kullanıcının aktif olarak bulunduğu oda/sekme, *izin veya müdahale olmadan zorla yeni odaya geçirilmez (Auto-switch yapılmaz).*
    Bunun yerine arayüzde (Web'de Select box sınırlarında, Mobile'da Tab kısmında) kırmızı/neon bir `animate-pulse` (yanıp sönme) efektiyle nazik bir bildirim verilir. Kullanıcı bilinçli olarak odaya kendisi tıklar.

### 🛡️ Admin Paneli — SENTINEL (Siber Operasyon Merkezi)

Admin paneli, `/admin` ana rotası altında, standart kullanıcı uygulamasından (`/app`) tamamen izole edilmiş bir yapıda çalışır. Bu izolasyon, yetkisiz erişimleri engellemek ve siber operasyon merkezi temasını korumak için tasarlanmıştır.

#### 🔐 Erişim ve Güvenlik Yapılandırması

Admin paneline erişim iki kademeli bir güvenlik kontrolünden geçer:
1.  **Auth Guard**: `App.tsx` seviyesinde `useAuth()` hook'u kullanılarak profilin yüklenmesi (`isLoading`) beklenir.
2.  **Role Check**: Profil yüklendikten sonra `profile.role === 'admin'` kontrolü yapılır. Yetkisiz kullanıcılar otomatik olarak `/app` dizinine, giriş yapmamış kullanıcılar ise `/login` sayfasına yönlendirilir.

#### ⚡ Geliştirici Erişimi (System Override)

Geliştirme ve test süreçlerinde admin yetkisi atamak için gizli bir **System Override** paneli mevcuttur:
*   **Erişim Noktası**: Landing sayfasının en altında, footer bölgesinde yer alan gizli **"naw"** butonu veya logonun yanındaki "System Override" tetikleyicisi.
*   **İşleyiş**: Bu form üzerinden giriş yapıldığında, sistem kullanıcının profilindeki `role` alanını otomatik olarak `admin` olarak günceller ve tüm auth context'lerini tazeleyerek `/admin` paneline yönlendirir.

#### 🎨 Tasarım Sistemi (SENTINEL Design Tokens)

| Token | Değer | Kullanım |
|-------|-------|----------|
| **Background** | `#111417` | Ana arka plan |
| **On-Surface** | `#e1e2e7` | Birincil metin rengi |
| **Primary Container (Neon Green)** | `#39ff14` | Vurgular, aktif elemanlar, glow efektleri |
| **Surface Container** | `#1d2023` | Kart/panel arka planı |
| **Outline Variant** | `#3c4b35` | Kenarlıklar, ayırıcılar |
| **On-Surface Variant** | `#baccb0` | İkincil metin, label'lar |
| **Secondary** | `#c3c6cf` | Tablo hücreleri, pasif metin |
| **Error / Tertiary Container** | `#c50015` / `#93000a` | Yasaklama, tehlike, çıkış aksiyonları |
| **Font Headline** | `Space Grotesk` | Başlıklar, navigasyon, etiketler |
| **Font Body** | `Inter` | Gövde metni |
| **Border Radius** | `0.125rem` (default), `0.75rem` (full) | Minimum yuvarlaklık, militaristik keskinlik |

#### 🧩 Bileşen Mimarisi

```
src/
├── layouts/
│   └── AdminLayout.tsx          # Sidebar + TopAppBar + Outlet wrapper
│
└── pages/admin/
    ├── AdminDashboard.tsx        # 01 GÖSTERGE PANELİ — Ana gösterge paneli
    ├── AdminUsers.tsx            # 02 KULLANICI YÖNETİMİ — Kullanıcı yönetimi
    ├── AdminRequests.tsx         # 03 TALEPLER — Talep onaylama
    ├── AdminMarket.tsx           # 04 PAZAR — Pazar onaylama
    ├── AdminFinance.tsx          # 05 FİNANS — Finansal işlemler
    ├── AdminMessages.tsx         # 06 MESAJLAR — Mesaj merkezi
    └── AdminLogout.tsx           # 07 ÇIKIŞ — Güvenli oturum kapatma
```

#### 🗺️ Rota Haritası

| Rota | Bileşen | Açıklama |
|------|---------|----------|
| `/admin` | `AdminDashboard` | Canlı telemetri, büyüme analitikleri, canlı log akışı |
| `/admin/users` | `AdminUsers` | Kullanıcı listeleme, filtreleme (şehir/yaş/cinsiyet), engelleme/çözme |
| `/admin/requests` | `AdminRequests` | Bekleyen taleplerin onay/red yönetimi |
| `/admin/market` | `AdminMarket` | Pazar ilanlarının moderasyonu ve Operasyon Geçmişi arşivi |
| `/admin/finance` | `AdminFinance` | Cüzdan bakiyeleri, günlük hacim, finansal operasyonlar |
| `/admin/messages` | `AdminMessages` | Destek talepleri ve sistem mesajları |
| `/admin/logout` | `AdminLogout` | Siber temalı güvenli çıkış ekranı (tam ekran, Layout dışı) |

#### 📁 SENTINEL Arşiv ve Takip Sistemi (Nisan 2026 Güncellemesi)

Sistem mimarisi, operasyonel verimliliği artırmak amacıyla **Admin Odaklı Arşivleme** modeline geçirilmiştir:

1.  **30 Günlük Yaşam Döngüsü**: Tüm ilanlar (Market) ve Talepler (P2P) oluşturulduğu andan itibaren 30 günlük bir son kullanma tarihine (`expiry_date`) sahip olur.
2.  **Otomatik Numaralandırma (ID System)**:
    *   Market ilanları: `WRK-XXXX` formatında benzersiz kimlik alır.
    *   P2P Talepler: `REQ-XXXX` formatında benzersiz kimlik alır.
3.  **Operasyon Geçmişi (Table View)**: Admin panelindeki Market ve Talepler sekmelerinde, geçmiş tüm işlemler yüksek yoğunluklu **Tablo Görünümü** ile listelenir.
4.  **Siber Arama (Tracking)**: Admin panelinde ilan numarası (WRK-ID / REQ-ID) bazlı anlık süzme ve takip sistemi mevcuttur.
5.  **Yinele (Renew) Mekanizması**: Kullanıcılar, süreleri dolan veya arşive düşmek üzere olan ilanlarını kendi panellerinden tek tuşla +30 gün uzatabilirler.

#### 📐 AdminLayout.tsx Yapısı

`AdminLayout`, tüm admin sayfalarını saran ana iskelet bileşendir ve şunları içerir:

*   **Sidebar (Sol Menü — `<aside>`)**: Ekranın sol %25'ini kaplayan, sabitlenmiş (`fixed`), yarı saydam (`backdrop-blur-xl`) navigasyon çekmecesi. Her menü öğesi `NavLink` ile aktif durumunu otomatik belirler ve yeşil neon (`#39ff14`) border + gradient ile vurgular.
*   **TopAppBar (Üst Bar — `<header>`)**: Yapışkan (`sticky`), bulanıklaştırılmış üst bilgi çubuğu. Admin token bilgisi ve avatar gösterir.
*   **ASCII Pattern Background**: Radial gradient ile oluşturulan ince noktasal arka plan deseni.
*   **FAB (Floating Action Button)**: Sağ alt köşede sabit, neon yeşil parıldayan operasyon butonu.
*   **Status Scanner**: Sidebar'ın altında `animate-pulse` ile sürekli titreşen yeşil bir sistem sağlık göstergesi.

#### 📊 AdminDashboard.tsx İçeriği

Dashboard sayfası şu bölümlerden oluşur:

1.  **Bento Grid Sayaçları** (3 sütun):
    *   **Aktif Kullanıcılar (Canlı)**: Canlı kullanıcı sayısı + yüzdelik değişim bar'ı.
    *   **Bekleyen Görevler**: Bekleyen görev sayısı, "İşlem Gerekli" badge'i ile.
    *   **Günlük Hacim**: Günlük işlem hacmi (₺), trend ikonu ile.

2.  **Asimetrik Grid** (7 sütun):
    *   **Büyüme Analitikleri** (4 sütun): CSS ile oluşturulmuş interaktif bar chart. Hover'da yükselen barlar ve tooltip.
    *   **LIVE_LOG** (3 sütun): Gerçek zamanlı olay akışı. `hud-border` (sol yeşil şerit) ile vurgulanan log satırları.

3.  **Operasyonel Plan**: "Düğüm Bağla" placeholder kartı ve ağ topolojisi görsel banner'ı.

#### 👥 AdminUsers.tsx İçeriği

*   **İstatistik Kartları**: Toplam kullanıcı sayısı + haftalık yeni üye.
*   **Filtre Çubuğu**: Şehir, yaş aralığı ve cinsiyet filtreleri (`<select>`). "Filtreleri Sıfırla" butonu.
*   **Kullanıcı Tablosu**: 12 sütunluk grid. Her satırda avatar, ad, şehir, yaş, cinsiyet ve aksiyon butonları.
    *   Aktif kullanıcılar: "Engelle" butonu (kırmızı neon glow).
    *   Yasaklı kullanıcılar: Üzeri çizili isim, "YASAKLI" etiketi, "Engeli Kaldır" butonu, `opacity-60`.
*   **Sayfalama**: İleri/geri navigasyon butonları, toplam kayıt bilgisi.

#### 🚪 AdminLogout.tsx İçeriği

Tam ekran, layout-dışı çıkış sayfası:
*   Kırmızı neon halka içinde `power_settings_new` ikonu.
*   "AKTİF OTURUM SONLANDIRILSIN MI?" başlığı.
*   Oturum meta verileri: Çalışma süresi, IP adresi, şifreleme türü.
*   İki aksiyon butonu: `İPTAL_ET` (gri) ve `ÇIKIŞI_ONAYLA` (kırmızı gradient, glow efekti).
*   Terminal footer: Protokol versiyonu, güvenlik kimliği, düğüm bilgisi.

#### 🔧 Veri Stratejisi

Şu aşamada tüm admin sayfaları **Stitch'ten gelen placeholder (sahte) verilerle** çalışmaktadır. Tasarım tamamen oturduğunda, tek bir hamleyle Supabase gerçek verilerine (`wallet_balance`, `pending_requests`, `profiles`, `transactions` vb.) bağlanılacaktır.

> **📝 NOT:** Tüm admin paneli arayüz metinleri (menüler, etiketler, butonlar, log mesajları, filtreler, durum bilgileri) **tamamen Türkçeleştirilmiştir** (05 Nisan 2026). SENTINEL marka adı ve teknik kodlar (renk tokenları, CSS sınıfları vb.) korunmuştur.

---

## 🛠️ Kurulum ve Çalıştırma

Projeyi yerel bilgisayarınızda (local) çalıştırmak için aşağıdaki adımları izleyebilirsiniz.

1. **Bağımlılıkların Yüklenmesi:**
   ```bash
   npm install
   ```

2. **Çevre Değişkenlerinin Ayarlanması:**
   Proje ana dizininde `.env` isimli bir dosya oluşturun ve Supabase ile diğer gerekli API anahtarlarınızı ekleyin:
   ```env
   VITE_SUPABASE_URL=sizin_supabase_proje_url
   VITE_SUPABASE_ANON_KEY=sizin_supabase_anon_key
   ```

3. **Geliştirme Sunucusunu Başlatma:**
   ```bash
   npm run dev
   ```
   Bu komut ile uygulama genellikle `http://localhost:5173` adresinde çalışmaya başlayacaktır.

4. **Production İçin Derleme (Build):**
   ```bash
   npm run build
   ```

## 🎨 Tasarım ve UI/UX Detayları

Workigom, kullanıcı deneyimi (UX) ve kullanıcı arayüzü (UI) açısından en yüksek standartları hedefler:
*   **Gelişmiş Renk Paletleri**: Modern ve yormayan renk kombinasyonları tercih edilmiştir.
*   **Responsive Tasarım**: Mobile-first yaklaşımı ile hem cep telefonlarında hem de masaüstü cihazlarda kusursuz görünüm.
*   **Dinamik Etkileşimler**: Butonlara tıklandığında, sayfa geçişlerinde ve listelemelerde Framer Motion kullanılarak akıcı mikro-animasyonlar sağlanır.
*   **Bildirim Entegrasyonu**: Kullanıcı okumadığı mesajlar veya uyarılar için Layout üzerinde canlı uyarı noktaları görür.

---

## 📋 Değişiklik Günlüğü (Changelog)

### v3.9.0 — 14 Nisan 2026, 06:40 (UTC+3)
**🎙️ Çapraz Platform Sesli Mesajlaşma (Web & Mobile Parite):**

- **Audio Codec Uyumluluğu (Kritik Düzeltme)**: Android cihazlardan `expo-av` kütüphanesi kullanılarak `.3gp` (AMR) formatında yollanan ses dosyalarının Web tarayıcılarında çalışmamasına (pasif kalmasına) neden olan şifreleme uyumsuzluğu çözüldü. Mobil sesin doğrudan evrensel `.m4a` (AAC / MPEG-4) formatında kaydedilip kodlanması sağlandı (`Audio.RecordingOptionsPresets.HIGH_QUALITY`).
- **Base64 Güvenilirliği (Kayıp Veri Önleme)**: Ses kaydı Base64'e dönüştürülürken React Native'in yerel lokal dosyalarda (`file://`) `fetch()` fonksiyonunda yaşadığı dosya bozma sorunu (Data corruption/clipping) terk edilerek tamamen `expo-file-system/legacy` asenkron Base64 dönüştürücüsüne geçildi.
- **Evrensel MP4 MIME Type**: Web tarayıcılarına aktarımı sağlayan Base64 string'i `data:audio/mp4;base64,` uyumluluğuyla sarmalandı. Chrome, Safari ve Edge tarafında `%100` oynatma uyumluluğuna ulaşıldı.
- **Özel Oda (Private Chat) Davet Akışı Düzenlemesi (UX)**: Karşı taraftan özel mesaj isteği geldiğinde, kullanıcının o anki çalışma alanının zorla değiştirilmesi iptal edilerek bildirim çubuğu (pulse effect) formatında daha nazik ve bilgilendirici UX yapısına dönüldü.

### v3.8.0 — 13 Nisan 2026, 06:45 (UTC+3)
**🔍 Çift Kademeli Konum Seçici (Dual-Dropdown) — Web & Mobil Parite:**

- **Web Header**: Pazar sayfasındaki konum filtresi, yan yana duran iki ayrı açılır menüye (Şehir ve İlçe) bölündü.
- **İlan Oluşturma**: Şehir seçim butonları yerine daha az yer kaplayan ve düzenli bir açılır menü yapısına geçildi.
- **Dinamik İlçe Filtresi**: Seçilen şehre göre ilçe listesinin anlık olarak güncellenmesi ve temizlenmesi sağlandı.
- **SENTINEL Stil Entegrasyonu**: Tüm yeni bileşenler, parlayan kenarlıklar ve siber-etiket (badge) sistemiyle uyumlu hale getirildi.

### v3.7.0 — 13 Nisan 2026, 01:40 (UTC+3)
**🔧 transactions_archive Eksik Sütun Düzeltmesi:**

- **Sorun:** `transactions` tablosunda status `completed`/`cancelled`/`dismissed` olduğunda trigger `transactions_archive` tablosuna yazmaya çalışıyordu. Ancak `city`, `district`, `expiry_date`, `listing_id` sütunları arşiv tablosunda mevcut değildi → `42703: column "city" of relation "transactions_archive" does not exist` hatası (400 Bad Request).
- **Neden:** `transactions_archive` tablosu, `transactions` tablosuna bu sütunlar eklenmeden önce oluşturulmuştu.
- **Çözüm:** `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` ile eksik sütunlar eklendi. Trigger fonksiyonu (`archive_completed_transaction`) güncellendi.
- **SQL Referans Dosyası:** `database/fix_archive_missing_columns.sql`

**Değişen Dosyalar:**
- `database/fix_archive_missing_columns.sql` [YENİ]: Migration script.

### v3.6.0 — 11 Nisan 2026, 02:10 (UTC+3)
**Bildirim Sistemi Yeniden Yapilandirmasi — Web ve Mobil Esitlik:**

**Bildirim Akisi (Web + Mobile ayni mantik):**
- Admin panelinden gonderilen `system` ve `transaction` tipi bildirimler artik kullanicinin **Mesajlar (Gelen Kutusu)** sayfasinda gorunur.
- Bildirimler, sohbet listesinin **ustunde** "Sistem Mesajlari" bolumu olarak gruplanir.
- Kullanici mesaj kutusunu actiginda okunmamis bildirimler otomatik `read: true` olarak isaretlenir.
- Badge (rozet) sayaci sifirlanir.

**Web (`Messages.tsx` + `Layout.tsx`):**
- `Messages.tsx`: `notifications` tablosundan `type IN ('system','transaction')` sorgulaniyor, collapsible bolum olarak sol panelde gosteriliyor.
- `Layout.tsx`: Sidebar ve mobil bottom nav'daki Mesajlar badge'i = `unreadMessageCount + unreadCount` (DM + admin bildirimleri toplam).
- Bell ikonu uzerindeki ayri badge kaldirildi; tum bildirimler mesaj ikonunda birlestirildi.

**Mobile (`MessagesListScreen.tsx` + `Header.tsx`):**
- `MessagesListScreen.tsx`: `notifications` tablosundan admin mesajlari cekilip gelen kutusunun ustunde "SISTEM MESAJLARI" bolumunde gosteriliyor.
- `Header.tsx`: Mesaj ikonu badge = `unreadMessageCount + unreadCount`. Bell ikonu badge kaldirildi.
- Ekran acildiginda okunmamis bildirimler otomatik `read: true` yapiliyor, `fetchCounts` ile badge guncelleniyor.

**Badge Hesaplama Formulu (her iki platformda ayni):**
```
totalInboxCount = unreadMessageCount (messages tablosu) + unreadCount (notifications tablosu)
```

**Veri Akisi:**
```
Admin -> notifications INSERT (type: system/transaction)
  -> Realtime subscription tetiklenir
  -> Badge artar (mesaj ikonu)
  -> Kullanici mesaj kutusunu acar
  -> Sistem Mesajlari bolumunde gorur
  -> Otomatik read: true -> Badge sifirlanir
```

### v3.5.0 — 11 Nisan 2026, 01:40 (UTC+3)
**Admin Panel Genisletmesi — Finans, Kullanici Detay ve Mesaj Merkezi:**

**Admin Finans Sayfasi (`AdminFinance.tsx`):**
- Tam Yeniden Tasarim: SENTINEL Financial Operations arayuzu uygulandi.
- 3 Asimetrik Stat Karti: Toplam Transfer Tutari, Supporter Odemeleri, Net Komisyon (`transactions_archive` verisi).
- Son Finansal Islemler Tablosu: Son 10 arsivlenmis islem (ID, Kullanici, Tutar, Tur, Durum).
- Aylik Kazanc Widget: Ilerleme cubuguyla 350K hedef takibi.
- Alt Bilgi Grid: Operasyonel Banka, Guvenlik Durumu, Son Denetim, Aktif Hesap Sayisi.

**Kullanici Detay Sayfasi (`AdminUserDetail.tsx`) [YENI]:**
- Route: `/admin/users/:userId` — AdminUsers listesinden tiklama ile erisim.
- Supabase Joins: `Promise.all` ile `profiles` + `transactions` + `swap_listings` es zamanli sorgusu.
- GUVEN_SKORU: `(tamamlanan / toplam) x 100` — Neon glow progress bar.
  - `>=80` = GUVENILIR | `>=50` = ORTA_RISK | `<50` = YUKSEK_RISK
- 4 Operasyon Sekmesi:
  1. GENEL_BAKIS — Profil verileri + Finansal ozet
  2. ISLEMLER — Tum transactions (SEEKER/SUPPORTER rolu, WRK-ID/REQ-ID koprusu)
  3. ILANLAR — swap_listings (ilan detay koprusu)
  4. AKTIVITE — Kronolojik timeline (islemler + ilanlar birlesik)

**Admin Kullanicilar (`AdminUsers.tsx`):**
- Gercek Veri: Supabase `profiles` tablosundan canli kullanici listesi.
- Arama: Isim, sehir veya ID ile filtreleme.
- Istatistikler: Toplam Kullanici, Yeni (Son 7 Gun), Admin Sayisi.
- Satir Navigasyonu: Her kullanici satirina tikla -> AdminUserDetail sayfasina gecis.

**Admin Mesaj Merkezi (`AdminMessages.tsx`) [YENI]:**
- TEK_KULLANICI Modu: Aranabilir dropdown ile kullanici sec -> `notifications` tablosuna bildirim gonder.
- TOPLU_DUYURU Modu: Tum kullanicilara batch insert ile bildirim.
- Bildirim Turu: `system` (genel duyuru) / `transaction` (finansal).
- Gonderim Gecmisi: Sag panelde localStorage ile kalici kayit.
- Veri Akisi: `notifications` tablosuna INSERT -> Kullanicinin Bildirim sekmesinde aninda gorunur.

**Capraz Platform Esitligi (Mobile):**
- `UserDetailScreen.tsx` [YENI]: Web'deki AdminUserDetail ile birebir ayni yapi (React Native).
- `MainStack.tsx`: UserDetail route eklendi.
- `linking.ts`: `user/:userId` deep link eklendi.
- Tum Supabase join yapilari, GUVEN_SKORU hesaplamasi ve 4 sekme mimarisi senkron.

### v3.5.0 — 13 Nisan 2026, 06:15 (UTC+3)
**🔍 Market Filtreleme Senkronizasyonu — Dual-Filter (Şehir/İlçe):**

- **Market Konum Yapısı**: Web ve Mobile arasında tam eşitlik sağlandı.
- **Dual-Filter Sistemi**: `Market.tsx` üzerinde Şehir ve İlçe seçimine dayalı ikili filtreleme mimarisi kuruldu.
- **Dinamik Konum Seçici**: Yeni iki sütunlu (Şehir | İlçe) dropdown tasarımı uygulandı.
- **Siber-Etiket Gösterimi**: Header ve aktif filtrelerde 'Şehir / İlçe' formatı (badge) standartlaştırıldı.
- **Lokal Filtreleme**: Sıfır sunucu yükü için tüm filtreleme işlemleri istemci tarafında optimize edildi.
- **Shared Data**: `marketLocations.ts` veri dosyası üzerinden merkezi yönetim sağlandı.

### v3.4.0 — 10 Nisan 2026, 08:00 (UTC+3)
**📦 Arşiv Sistemi & Admin Panel Sadeleştirmesi:**

- **`transactions_archive` Tablosu**: Tamamlanan/iptal edilen/reddedilen talepler otomatik olarak arşiv tablosuna kopyalanır (DB trigger ile).
- **Admin Operasyon Geçmişi**: Artık `transactions_archive` tablosundan veri çeker (eskiden `transactions` tablosundan filtreleniyordu).
- **Admin Panel Sadeleştirmesi**: Sayfa başlığı ("P2P Takas Yönetimi" + sayaçlar) kaldırıldı, dikey alan kazanıldı.
- **Operasyon Geçmişi Tablosu**: 6 sütundan 4 sütuna sadeleştirildi (İşlem_ID, Kullanıcı, Tutar, Timestamp).
- **SQL Referans Dosyası**: `database/create_transactions_archive.sql` oluşturuldu.

### v3.3.0 — 10 Nisan 2026, 05:00 (UTC+3)
**🔒 Çapraz Platform Veritabanı Uyum & RLS Kesinleştirmesi:**

- **RLS Politika Düzeltmesi**: `transactions` tablosunun SELECT ve UPDATE politikaları admin rolü desteği ile yeniden yapılandırıldı. Admin artık `pending` talepleri görebilir ve onay/red yapabilir.
- **Admin Onay Akışı**: Web ve Mobile'dan oluşturulan tüm talepler `status = 'pending'` ile başlar, admin onayı sonrası `waiting-supporter` olur.
- **İptal Farklılaştırması**: `cancelTransactionBySeeker` (kalıcı iptal) ve `cancelTransactionBySupporter` (havuza geri döndürme) fonksiyonları Web'e eklendi, Tracker güncellendi.
- **Tip Senkronizasyonu**: Mobile `Profile` tipine `role` eklendi, `SwapListing`'den deprecated `user_id` kaldırıldı.
- **SQL Referans Dosyası**: `database/fix_rls_admin_policies.sql` oluşturuldu.

### v3.2.0 — 09 Nisan 2026, 22:50 (UTC+3)
**🛠️ ESLint & Kod Kalitesi Düzeltme Raporu:**

Projede tespit edilen **22 adet ESLint hatası/uyarısı** tamamen giderildi. Düzeltme detayları:

| # | Dosya | Sorun | Çözüm |
|---|-------|-------|-------|
| 1 | `src/pages/Home.tsx` | `setCurrentSlide` → `useEffect` içinde `setState` (cascading renders) | `rawCurrentSlide` + türetilmiş `currentSlide` değişkeni ile çözüldü |
| 2 | `src/pages/Profile.tsx` | `updates: any` tip ataması | `Record<string, string \| null>` ile değiştirildi |
| 3 | `src/pages/Profile.tsx` | `catch (error: any)` güvensiz hata yakalama | `error: unknown` + `instanceof Error` kontrolü |
| 4 | `src/lib/services.ts` (×4) | `as any` / `as any[]` tip atamaları | `unknown` ve spesifik dönüş tipleriyle değiştirildi |
| 5 | `src/lib/supabase.ts` (×2) | `@ts-ignore` kullanımı | `@ts-expect-error` ile güncellendi |
| 6 | `src/components/landing/AdminDirectLogin.tsx` | `catch (err: any)` güvensiz hata yakalama | `err: unknown` + `instanceof Error` kontrolü |
| 7 | `src/pages/admin/AdminMarket.tsx` (×7) | `(l.profiles as any)?.full_name` tip atamaları | Doğrudan `l.profiles?.full_name` (interface zaten tanımlı) |
| 8 | `src/pages/admin/AdminRequests.tsx` | `(t.profiles as any)?.full_name` tip ataması | Doğrudan `t.profiles?.full_name` |
| 9 | `src/pages/swap/SwapCreate.tsx` | `user?.id!` (non-null-asserted-optional-chain) | `user!.id` olarak düzeltildi |
| 10 | `src/pages/talepler/TaleplerCreate.tsx` | `_user` kullanılmayan değişken | `useAuth()` çağrısı olarak sadeleştirildi |
| 11 | `src/pages/talepler/Tracker.tsx` | `setHasFiredConfetti` → `useEffect` içinde `setState` | `useState` → `useRef` ile değiştirildi |

**Sonuç:** ESLint ✅ 0 hata · TypeScript (tsc --noEmit) ✅ 0 hata

### v3.1.0 — 09 Nisan 2026
**🔧 Senkronizasyon ve Modernizasyon:**
- **GitHub Sync**: Web repositoriesi GitHub'daki en güncel sürümle senkronize edildi.
- **Admin Paneli & Kullanıcı Yönetimi**: Kullanıcı grid sistemi, istatistik kartları ve admin güvenliği için yeni arayüz geliştirmeleri eklendi.
- **Protokol Güncellemesi**: SENTINEL ID yapısı ve işlem takibi (Tracker) mimarisi standartlaştırıldı.

---

### v4.0.0 — 30 Mayıs 2026
**🎨 UI/UX Revizyonu: True Glassmorphism & Anti-Gravity Aesthetic:**

- **Tamamen Şeffaf ve Cam Görünüm:** Tüm uygulamada katı arka plan renkleri (bg-gray-800, bg-[#11182E] vb.) tamamen kaldırılarak yerine gerçek Glassmorphism yaklaşımı olan `bg-white/5 backdrop-blur-md border border-white/10` sınıfları entegre edildi.
- **Kozmik Arka Plan:** Uygulamanın zeminine derinlik hissi katan animasyonlu bir mesh gradient eklendi (`bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-[#070B1F] to-black`).
- **Anti-Gravity Gölgeler:** Kartlar ve butonlardaki siyah, düz gölgeler, yer çekimsizliği (anti-gravity) andıran renkli parlamalar (`shadow-[0_0_15px_rgba(77,124,255,0.15)]`) ve yukarı kayma (`hover:-translate-y-1`) efektleriyle yenilendi.
- **Yapay Zeka Destekli Reklam Bannerları:** Ana sayfadaki düz renkli hero carousel yerine, masaüstü ve mobil ekranlar için özel üretilmiş, 2 boyutlu gerçekçi premium reklam görselleri eklendi.
- **Gradient Başlıklar:** Başlıklarda düz beyaz renk yerine `bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400` uygulanarak tipografi güçlendirildi.
- Bu güncellemeler sonucunda uygulama sıradan bir SaaS paneli olmaktan çıkıp, Discord / Revolut standartlarında, 10 milyon dolarlık bir girişim ($10M startup) premium hissiyatına kavuşturuldu.
- **Çapraz Platform Eşitliği:** Tüm bu estetik geliştirmeler (cam efekti, neon gölgeler ve dinamik zemin) aynı zamanda React Native Mobile uygulamasına da (`expo-blur` ve `react-native-drop-shadow` mimarisiyle) birebir uyarlanmıştır.

---
*Son Güncelleme: 30 Mayıs 2026, 23:45 (UTC+3)*
