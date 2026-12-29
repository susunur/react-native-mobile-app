# 📱 ChefBox — Cross-Platform Mobile Application

![Durum](https://img.shields.io/badge/Durum-Tamamland%C4%B1-brightgreen)

React Native, Expo Router ve Supabase altyapısı kullanılarak geliştirilen, web uygulamasıyla tam senkronize çalışan çapraz platform (iOS, Android & Web) yemek/tarif ve sipariş uygulaması.

## 🚀 Kullanılan Teknolojiler
- **Framework:** React Native & Expo
- **Yönlendirme (Navigation):** Expo Router (Tab & Stack)
- **Veritabanı & Auth:** Supabase (PostgreSQL & Auth)
- **Dil:** JavaScript / TypeScript (`_layout.tsx`)

## ✨ Öne Çıkan Özellikler
- **Dinamik Sepet & Rozet Yönetimi:** `CartContext` ile tab bar üzerinde gerçek zamanlı güncellenen sepet rozeti ve adet/fiyat hesaplama.
- **Sipariş Akışı & Geçmişi:** Profil bilgileriyle birlikte Supabase `orders` ve `order_items` tablolarına sipariş kaydı, teslimat adresi/telefon görüntüleme, durum rozetleri (`alindi`, `hazirlaniyor`, `yolda`, `teslim_edildi`, `iptal_edildi`) ve onay modalı ile sipariş iptali.
- **Hesap & Profil Yönetimi:** Supabase `profiles` tablosu üzerinden ad soyad, telefon ve teslimat adresi görüntüleme ve güncelleme.
- **Cross-Platform UI:** Web ve mobilde tutarlı çalışan özel `CustomModal` bileşeni ve duyarlı arayüz tasarımı.
- **Web ile Senkronizasyon:** Next.js web uygulaması ile aynı Supabase veritabanını paylaşarak sepet, favori, profil ve siparişlerin eş zamanlı takibi.

## ⚙️ Kurulum ve Çalıştırma

```bash
git clone https://github.com/susunur/react-native-mobile-app.git
cd react-native-mobile-app
npm install
```

Proje ana dizininde bir `.env` dosyası oluşturup Supabase bilgilerini ekleyin:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Ardından uygulamayı başlatın:

```bash
npx expo start
```
