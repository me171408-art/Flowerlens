# FlowerLens - Android Build

Bu klasör, FlowerLens uygulamasının **Android** yapılandırması ve yayınlama dosyalarını içerir.

## 📁 Klasör Yapısı

```
FlowerLens-Android/
├── App.tsx                    # Ana uygulama girişi
├── app.json                   # Expo yapılandırması (Android odaklı)
├── eas.json                   # EAS Build yapılandırması
├── package.json               # Bağımlılıklar
├── tsconfig.json              # TypeScript ayarları
├── assets/                    # Görseller (icon, splash)
│   ├── icon.png
│   ├── adaptive-icon.png
│   └── splash.png
└── src/
    ├── screens/               # Ekran bileşenleri
    ├── services/              # API ve storage servisleri
    └── types/                 # TypeScript tipleri
```

## 🚀 Android Build Adımları

### 1. Bağımlılıkları Yükle

```bash
cd FlowerLens-Android
npm install
```

### 2. EAS CLI Kurulumu

```bash
npm install -g eas-cli
```

### 3. Expo Hesabına Giriş

```bash
eas login
# veya yeni hesap oluştur: eas register
```

### 4. API Key Ekle

`src/services/claudeApi.ts` dosyasını aç ve şu satırı değiştir:

```typescript
const ANTHROPIC_API_KEY = 'YOUR_ANTHROPIC_API_KEY';
// ↓↓↓
const ANTHROPIC_API_KEY = 'sk-ant-...'; // Senin API key'in
```

API key al: https://console.anthropic.com

### 5. Proje ID Oluştur (İlk Build Öncesi)

```bash
eas init
```

Bu komut `app.json` içindeki `extra.eas.projectId` alanını otomatik doldurur.

---

## 📱 Build Komutları

### APK (Test - Doğrudan Yüklenebilir)

Telefona doğrudan yüklemek için:

```bash
eas build --platform android --profile preview
```

**Çıktı:** `.apk` dosyası

### AAB (Google Play İçin)

Google Play Store'a yüklemek için:

```bash
eas build --platform android --profile production
```

**Çıktı:** `.aab` (Android App Bundle)

---

## 🏪 Google Play Store Yayınlama

### Gereksinimler

1. **Google Play Console Hesabı**: [play.google.com/console](https://play.google.com/console)
   - Tek seferlik $25 ücret
2. **Uygulama Paketi**: `com.sahabettinadiyaman.flowerlens`
3. **Gizlilik Politikası URL** (gerekli)
4. **Ekran Görüntüleri** (gerekli):
   - Telefon: 1080x1920 (en az 2)
   - Tablet: 2048x2732 (opsiyonel)

### Yayınlama Adımları

```mermaid
1. eas build --platform android --profile production
   ↓
2. Build tamamlandığında indirme linki al
   ↓
3. Google Play Console → Uygulama oluştur
   ↓
4. "Üretim" → "Yeni sürüm oluştur"
   ↓
5. AAB dosyasını yükle
   ↓
6. Mağaza girişi (açıklama, görseller)
   ↓
7. İçerik derecelendirmesi
   ↓
8. Yayınla
```

### Otomatik Submit (Opsiyonel)

`eas.json` submit ayarları yapıldıysa:

```bash
eas build --platform android --profile production --auto-submit
```

Bu komut build sonrası otomatik olarak Play Console'a yükler.

---

## 🔧 Troubleshooting

### Build Hatası: "Could not find method namespace()"

Node sürümünü kontrol et:
```bash
node --version  # v18+ önerilir
```

### APK Yüklenmiyor

1. "Bilinmeyen kaynaklardan yükleme" ayarını aç
2. Önceki sürümü kaldır (varsa)
3. imzasız build kullanma - EAS imzalı build üretir

### API Key Hatası

`claudeApi.ts` içinde API key'in doğru olduğundan emin ol:
```typescript
const ANTHROPIC_API_KEY = 'sk-ant-api03-...'; // sk-ant- ile başlamalı
```

---

## 📋 Checklist

Build önce kontrol et:

- [ ] `npm install` tamamlandı
- [ ] API key eklendi (`src/services/claudeApi.ts`)
- [ ] `eas login` yapıldı
- [ ] `eas init` ile project ID oluşturuldu
- [ ] `assets/icon.png` var (1024x1024)
- [ ] `assets/adaptive-icon.png` var (1024x1024)
- [ ] `assets/splash.png` var (1284x2778)

---

## 📦 Build Profilleri

| Profil | Komut | Kullanım |
|--------|-------|----------|
| `development` | `eas build --profile development` | Geliştirme (hot reload) |
| `preview` | `eas build --profile preview` | **Test APK** |
| `preview-aab` | `eas build --profile preview-aab` | Test AAB |
| `production` | `eas build --profile production` | **Play Store** |

---

## 🌐 Faydalı Linkler

- EAS Build: https://docs.expo.dev/build/introduction/
- Google Play Console: https://play.google.com/console
- Anthropic API: https://console.anthropic.com

---

**Hazırlayan:** Sahabettin Adıyaman  
**Versiyon:** 1.0.0  
**Son Güncelleme:** 2026-04-15
