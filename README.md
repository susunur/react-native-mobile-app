# 📱 ChefBox — Cross-Platform Mobile Application

![Durum](https://img.shields.io/badge/Durum-Tamamland%C4%B1-brightgreen)

React Native, Expo Router ve Supabase altyapısı kullanılarak geliştirilen, web uygulamasıyla tam senkronize çalışan çapraz platform (iOS, Android & Web) yemek/tarif ve sipariş uygulaması.

## 🚀 Kullanılan Teknolojiler
- **Framework:** React Native & Expo
- **Yönlendirme (Navigation):** Expo Router (Tab & Stack)
- **Veritabanı & Auth:** Supabase (PostgreSQL & Auth)
- **Dil:** JavaScript / TypeScript (`_layout.tsx`)

## ✨ Öne Çıkan Özellikler
- **Dinamik Sepet Yönetimi:** Gerçek zamanlı güncellenen sepet rozeti, ürün adedi ve toplam fiyat hesaplama.
- **Sipariş Takibi ve İptali:** Hızlı sipariş oluşturma, geçmiş siparişleri görüntüleme, durum takibi ve kolay iptal imkânı.
- **Profil ve Hesap Yönetimi:** Kullanıcı girişi/kaydı ile ad soyad, telefon ve teslimat adresi bilgilerini düzenleme.
- **Çapraz Platform Uyumluluk:** Hem mobilde hem webde tutarlı çalışan özel bildirim pencereleri ve duyarlı arayüz.
- **Web ile Eş Zamanlı Senkronizasyon:** Web uygulamasıyla aynı altyapıyı kullanarak sepet, favori ve siparişlerin anlık takibi.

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
