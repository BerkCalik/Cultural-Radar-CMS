# Cultural Radar CMS

Cultural Radar mobil uygulaması için geliştirilmiş içerik yönetim sistemi (CMS). Firebase Firestore üzerindeki ülke, öğrenme yolu, ders, quiz ve rozet gibi içerikleri yönetmenizi, kullanıcıları listelemenizi ve AI destekli içerik üretmenizi sağlar.

---

## Tech Stack

| Katman            | Teknoloji                      |
| ----------------- | ------------------------------ |
| Framework         | Next.js 16 (App Router)        |
| Dil               | TypeScript (strict)            |
| UI Bileşenleri    | shadcn/ui                      |
| Stil              | Tailwind CSS v4                |
| Client State      | Zustand                        |
| Server State      | TanStack Query (React Query)   |
| Backend / Veri    | Firebase Admin SDK (Firestore) |
| AI İçerik         | OpenAI API (GPT-4o)            |
| Form Yönetimi     | React Hook Form + Zod          |
| Lint              | ESLint v9 (flat config)        |
| Format            | Prettier                       |

---

## Özellikler

- **Dashboard** — Kullanıcı istatistikleri, haftalık aktivite grafiği, içerik sağlığı özeti
- **Kullanıcı Yönetimi** — Firebase Authentication kullanıcılarını listeleme ve görüntüleme
- **Ülke Yönetimi** — Ülke CRUD işlemleri, çoklu dil desteği (TR/EN)
- **Öğrenme Yolları** — Ülkelere bağlı path oluşturma ve sıralama
- **Ders Yönetimi** — Ders içeriği, ipuçları, sık yapılan hatalar
- **Quiz Yönetimi** — Çoktan seçmeli soru havuzu
- **Rozetler** — Koşula bağlı rozet tanımları
- **AI İçerik Üretici** — OpenAI ile otomatik ders ve quiz içeriği oluşturma

---

## Klasör Yapısı

```
├── app/                     # Next.js App Router sayfaları
│   ├── ai-content-creator/  # AI içerik üretici sayfası + server actions
│   ├── badges/              # Rozet yönetimi
│   ├── countries/           # Ülke yönetimi + server actions
│   ├── lessons/             # Ders yönetimi
│   ├── paths/               # Öğrenme yolu yönetimi
│   ├── quizzes/             # Quiz yönetimi
│   ├── users/               # Kullanıcı listesi
│   ├── globals.css          # Global stil ve tema değişkenleri
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Dashboard ana sayfa
├── components/              # UI bileşenleri
│   ├── ui/                  # shadcn/ui temel bileşenleri
│   ├── ai-content-creator/  # AI içerik üretici alt bileşenleri
│   ├── common/              # Paylaşılan bileşenler
│   ├── countries/           # Ülke form ve tablo bileşenleri
│   ├── dashboard/           # Dashboard grafik ve panel bileşenleri
│   └── forms/               # Form alanı bileşenleri
├── lib/                     # Servis ve yardımcı fonksiyonlar
│   ├── ai-content/          # AI içerik şema, prompt, ID yardımcıları
│   ├── countries/           # Ülke validasyon şeması, bölge sabitleri
│   ├── dashboard/           # Dashboard özet hesaplama
│   ├── firebase/            # Firebase Admin SDK soyutlaması (CRUD)
│   └── env.ts               # Ortam değişkeni okuma
├── stores/                  # Zustand store'ları (sidebar, theme)
├── types/                   # TypeScript interface tanımları
├── docs/                    # Tasarım ve implementasyon planları
└── public/                  # Statik dosyalar
```

---

## Kurulum

### Gereksinimler

- [Bun](https://bun.sh) (önerilen) veya Node.js 20+
- Firebase projesi (Firestore + Authentication aktif)
- OpenAI API anahtarı (AI içerik üretici için)

### Ortam Değişkenleri

Proje kökünde `.env.local` dosyası oluşturun. `.env.example` şablonunu kullanabilirsiniz:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-client-email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o
```

> **Firebase service account key'i** Firebase Console → Project Settings → Service Accounts → Generate New Private Key adımlarıyla edinebilirsiniz. JSON dosyasını proje köküne koymayın, `.gitignore` ile korunmaktadır.

### Bağımlılıkları Yükleme

```bash
bun install
```

### Geliştirme Sunucusu

```bash
bun dev
```

Tarayıcıda [http://localhost:3000](http://localhost:3000) adresini açın.

---

## Kullanılabilir Komutlar

| Komut               | Açıklama                        |
| ------------------- | ------------------------------- |
| `bun dev`           | Geliştirme sunucusunu başlatır  |
| `bun run build`     | Production build alır           |
| `bun start`         | Production sunucusunu başlatır  |
| `bun run lint`      | ESLint ile kod kontrolü yapar   |
| `bun run typecheck` | TypeScript tip kontrolü yapar   |
| `npx prettier . --write` | Kod formatlaması düzeltir |

---

## Firestore Veri Modeli

```
users/{userId}
  uid, email, displayName, photoURL, isAnonymous, contentLanguage,
  activePathId, totalXp, weeklyXp, streakDays, level, ...

countries/{countryId}
  countryCode, region, order, accentColor, imageUrl, isPublished
  └── localizations/{lang}: name, description

paths/{pathId}
  countryId, totalLessons, order, isPublished
  └── localizations/{lang}: title, description

lessons/{lessonId}
  pathId, order, xpReward, estimatedMinutes
  └── localizations/{lang}: title, body, tips[], didYouKnow[], commonMistake[]

quizzes/{quizId}
  lessonId
  └── questions/{questionId}
      order, type, correctOptionId
      └── localizations/{lang}: question, explanation, options{optId: text}

badges/{badgeId}
  condition{type, pathId?, countryId?, threshold?}, order, isPublished
  └── localizations/{lang}: name, description
```

Tüm içerikler Türkçe (`tr`) ve İngilizce (`en`) olarak çift dilli saklanır.

---

## Geliştirme Akışı

1. Yeni özellik için branch açın
2. Bileşenleri SOLID prensiplerine uygun yazın
3. Tip tanımlarını `types/` altında interface olarak tanımlayın
4. `bun run typecheck` ile tip kontrolü yapın
5. `bun run lint` ile lint kontrolü yapın
6. PR açın, review alın, merge edin
