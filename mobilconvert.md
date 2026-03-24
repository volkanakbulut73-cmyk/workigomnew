# 📱 Workigom Mobile Dönüşüm – Faz Bazlı Yol Haritası (Antigravity Prompt)

## 🎯 Proje Amacı

Mevcut web uygulamasının (React + Supabase) backend ve veritabanı altyapısı korunarak, mobil-first bir yaklaşımla React Native (Expo) kullanılarak yeniden geliştirilmesi.

Bu çalışma bir “UI port” değil, **mobile-native UX ve product redesign** sürecidir.

---

# ⚠️ Kritik Ürün Kararları (Değiştirilemez)

1. Navigation yapısı:

   * Bottom Tabs:

     * Home
     * Talepler
     * Market
     * Muhabbet (Realtime Chat)
     * Profile

2. Messages (DM sistemi):

   * Bottom tab içinde olmayacak
   * Home header’da:

     * 🔔 Notifications
     * 💬 Messages (badge’li)

3. Chat sistemi ayrımı:

   * Messages → Persistent (transactional)
   * Muhabbet → Realtime (broadcast)

---

# 🧱 FAZ 1 — Foundation & Architecture

## Hedef

Mobil uygulamanın teknik temelinin kurulması

## Kapsam

* React Native (Expo) setup
* Supabase bağlantısı (Auth + DB + Realtime)
* Environment config
* Navigation altyapısı (React Navigation)
* Global state setup (Auth + Notifications)

## Beklenen Çıktı

* Login/Register çalışan app
* Auth session persistence
* Boilerplate navigation

---

# 🧭 FAZ 2 — Navigation & Layout System

## Hedef

Mobile-first navigation sisteminin kurulması

## Kapsam

* Bottom Tab Navigator (5 tab)
* Header sistemi:

  * Notification icon (badge)
  * Message icon (badge)
* Global layout component
* Safe area + responsive yapı

## Beklenen Çıktı

* Tüm sayfalara erişilebilen navigation skeleton
* Header’dan Messages erişimi

---

# 🏠 FAZ 3 — Home & Core UX

## Hedef

Ana ekranın mobile UX’e uygun şekilde yeniden tasarlanması

## Kapsam

* Home dashboard redesign
* Quick actions (Talepler / Market / Chat girişleri)
* Notification preview
* Message preview (son konuşmalar)

## Beklenen Çıktı

* Kullanıcıyı yönlendiren güçlü bir Home ekranı

---

# 💸 FAZ 4 — Talepler (Core Feature)

## Hedef

Ana iş modelinin mobil uyumlu hale getirilmesi

## Kapsam

* Talepler listesi (card-based UI)
* Create flow → step-by-step wizard
* Transaction status sistemi
* Tracker → vertical timeline

## Beklenen Çıktı

* Full çalışan Talepler sistemi

---

# 🛒 FAZ 5 — Market (Takas)

## Hedef

Marketplace deneyiminin mobil uyarlanması

## Kapsam

* Listing grid/list view
* Create listing
* Detail page (image gallery)
* Listing → message başlatma

## Beklenen Çıktı

* Aktif marketplace akışı

---

# 💬 FAZ 6 — Messages (Persistent Chat)

## Hedef

İşlem bazlı mesajlaşma sisteminin kurulması

## Kapsam

* Thread list
* Chat screen
* Realtime updates (Supabase)
* Message input + media

## Beklenen Çıktı

* WhatsApp benzeri çalışan DM sistemi

---

# 🌍 FAZ 7 — Muhabbet (Realtime Chat)

## Hedef

Sosyal chat deneyiminin mobile optimize edilmesi

## Kapsam

* Realtime broadcast entegrasyonu
* Presence (online users)
* Bottom sheet (user list / rooms)
* Media (image/audio)

## Beklenen Çıktı

* Akıcı ve hızlı global chat

---

# 🔔 FAZ 8 — Notifications & Engagement

## Hedef

Kullanıcı geri dönüşünü artırmak

## Kapsam

* Push notifications (Firebase/APNS)
* In-app notifications
* Badge sistemi (Messages + Notifications)
* Deep linking (chat / transaction)

## Beklenen Çıktı

* Aktif engagement sistemi

---

# ⚡ FAZ 9 — Performance & Optimization

## Hedef

Mobil performansın stabilize edilmesi

## Kapsam

* Image compression
* Lazy loading / pagination
* Realtime optimizasyonu
* Network error handling

## Beklenen Çıktı

* Stabil ve hızlı app

---

# 🎯 FAZ 10 — Polish & Production

## Hedef

Production-ready hale getirme

## Kapsam

* UI polish
* Animations
* Edge case handling
* Store submission hazırlığı

## Beklenen Çıktı

* App Store / Play Store release

---

# 🚨 Beklentiler

Antigravity’den beklenen:

* Sadece teknik implementasyon değil, **UX önerileri**
* Mobile-native pattern’lere uygun tasarım
* Feature önceliklendirme desteği
* Gerektiğinde mevcut web akışlarını yeniden tasarlama

---

# 🧠 Not

Bu proje:

* Backend rewrite içermez
* Mevcut Supabase yapısı korunacaktır
* Ama frontend ve UX tamamen mobile-first yeniden düşünülmelidir

---
# 📱 Platform Uyumluluk & Yayın Gereksinimleri

## 🎯 Hedef

Geliştirilecek mobil uygulama:

* Hem **iOS** hem **Android** platformlarında çalışmalıdır
* Tüm modern cihaz ve ekran boyutlarıyla uyumlu olmalıdır
* Store yayın gereksinimlerini eksiksiz karşılamalıdır

---

## 📲 Platform Kapsamı

### iOS

* Minimum destek: iOS 13+
* iPhone (tüm ekran boyutları)
* Notch / Dynamic Island uyumu
* Safe Area uyumlu UI

### Android

* Minimum destek: Android 8 (API 26)+
* Farklı ekran boyutları ve çözünürlükler
* Düşük/orta segment cihaz performans optimizasyonu

---

## 🏪 Store Uyumluluğu

### App Store (Apple)

* Apple Human Interface Guidelines uyumu
* Performans ve crash-free gereksinimleri
* Privacy policy ve permission yönetimi
* Push notification izin akışı doğru kurgulanmalı

### Google Play

* Material Design prensiplerine uyum
* Android permission yönetimi
* Farklı cihazlarda stabil çalışma
* Play Store politikalarına uyum

---

## ⚙️ Teknik Gereksinimler

* React Native (Expo tercih edilir)
* Cross-platform tek codebase
* Platform-specific davranışlar gerektiğinde ayrıştırılmalı
* Keyboard handling (iOS/Android farklılıkları dikkate alınmalı)
* Navigation gesture uyumluluğu (back swipe, hardware back)

---

## 🔔 Notification & Background Behavior

* iOS ve Android için ayrı push notification konfigürasyonu
* Background / foreground davranışlarının doğru yönetimi
* Deep linking (notification → ilgili ekran)

---

## 📷 Media & Permissions

* Kamera, galeri, mikrofon izinleri platforma uygun şekilde yönetilmeli
* iOS permission açıklamaları (App Store reject olmaması için)
* Android runtime permission handling

---

## ⚡ Performans

* Düşük cihazlarda stabil çalışma zorunlu
* Image optimization (upload & render)
* Network başarısızlık senaryoları handle edilmeli

---

## 🚨 Beklenti

Antigravity’den beklenen:

* Tek bir platforma değil, **gerçek cross-platform deneyim**
* Store reject risklerini minimize eden geliştirme
* iOS ve Android UX farklarını dikkate alan çözümler

---
