# Culture CMS — Agent Rules

Bu proje, Firebase tabanlı bir mobil uygulamanın CMS (içerik yönetim sistemi) Next.js projesidir. Kullanıcı listeleme, Firestore verilerini yönetme gibi özellikleri barındırır.

---

## Teknoloji Yığını

| Katman       | Tercih                  | Not                                          |
| ------------ | ----------------------- | -------------------------------------------- |
| Framework    | Next.js 16 (App Router) | RSC + Client Components                      |
| UI           | shadcn/ui bileşenleri   | `components.json` üzerinden ekleme           |
| Stil         | Tailwind CSS v4         | `globals.css` `@theme inline`                |
| Client state | Zustand                 | Context API kullanılmayacak                  |
| Server state | TanStack Query          | Firestore verileri için önbellek / refetch   |
| Firebase     | Firebase Admin SDK      | Service account ile server-side              |
| Tür sistemi  | TypeScript strict       | Interface tabanlı tip tanımları              |
| Doğrulama    | — (yok)                 | Interface ile yetiniliyor, Zod kullanılmıyor |
| Lint         | ESLint v9 (flat config) | `eslint-config-next`                         |
| Format       | Prettier                | `.prettierrc` proje kökünde                  |
| Type check   | `tsc --noEmit`          | `typecheck` script'i mevcut                  |

---

## Mimari Kurallar

### SOLID

- **S**ingle Responsibility: Her bileşen / fonksiyon tek bir sorumluluğa sahip olmalı.
- **O**pen/Closed: Genişletmeye açık, değişikliğe kapalı. Yeni özellikler mevcut kodu değiştirerek değil, ekleme yaparak gelmeli.
- **L**iskov Substitution: Türetilen tipler, temel tiplerin yerine geçebilmeli.
- **I**nterface Segregation: Büyük interface'ler yerine küçük, odaklı interface'ler.
- **D**ependency Inversion: Yüksek seviyeli modüller düşük seviyeli modüllere bağlı olmamalı. Servis katmanı arayüzlerle soyutlanmalı.

### Bileşen Ayrımı

- Büyük ekran bileşenleri tek dosyada yazılmaz. Alt bileşenlere, hook'lara ve yardımcı fonksiyonlara bölünür.
- Server Components (`"use server"` / `async component`) ve Client Components (`"use client"`) ayrımı net olmalı.
- Çoğunlukla client-side ilerlenir. Firebase çağrıları server-side olabilir.
- Bileşen adları PascalCase, dosya adları kebab-case veya PascalCase (Next.js konvansiyonuna göre).

### State Yönetimi

- **Zustand:** UI durumu, kullanıcı oturumu, filtreler, geçici state.
- **TanStack Query (React Query):** Firestore'dan gelen her türlü sunucu verisi. Önbellekleme, arka planda güncelleme, optimistic update.
- Store'lar `stores/` altında, hook'lar `hooks/` altında.

### Firebase

- Firebase Admin SDK service account ile bağlanır.
- Service account credential'ları ortam değişkenlerinde saklanır, asla kodda hard-coded olmaz.
- Firestore CRUD işlemleri `lib/firebase/` altında soyutlanır.
- Tip tanımları `types/` altında interface olarak tanımlanır.

## Firestore Şeması

```
users/{userId}
  uid, email, displayName, photoURL, isAnonymous, contentLanguage, activePathId,
  totalXp, weeklyXp, streakDays, level, nextLevelXpRemaining, weeklyActivity[],
  totalQuizzesCompleted, totalCorrectAnswers, totalAnswers,
  unlockedBadgeIds[],
  createdAt, updatedAt

users/{userId}/progress/{pathId}
  completedLessonIds[], startedAt, completedAt, updatedAt,
  unlockedBadgeIds[], activePathId, totalXp, weeklyXp, streakDays, level,
  nextLevelXpRemaining, weeklyActivity[]

countries/{countryId}
  countryCode, region, order, accentColor, imageUrl, isPublished, createdAt, updatedAt
  └── localizations/{lang}: name, description

paths/{pathId}
  countryId, totalLessons, order, isPublished, createdAt, updatedAt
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

### Hata Yönetimi

- Global error boundary (`error.tsx`) her route segment'inde bulunur.
- Toast bildirimleri için merkezi bir bildirim sistemi (örn. `sonner`) kullanılır.
- Firestore işlemlerinde hata durumları yakalanır, kullanıcıya anlamlı mesaj gösterilir.

---

## Klasör Yapısı

```
src/
├── app/                    # Next.js App Router sayfaları
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── error.tsx           # Global error boundary
├── components/             # Paylaşılan UI bileşenleri
│   └── ui/                # shadcn/ui bileşenleri
├── hooks/                  # Özel React hook'ları
├── lib/                    # Yardımcı fonksiyonlar, servis katmanı
│   └── firebase/          # Firebase Admin SDK soyutlaması
├── stores/                 # Zustand store'ları
├── types/                  # TypeScript interface'leri
└── providers/             # Client-side context provider'lar (QueryClient vb.)
```

> Not: Bu proje `src/` klasörü kullanmıyorsa `app/`, `components/` vb. doğrudan kök altında olur — mevcut yapıya bak.

---

## Tooling

### ESLint

```bash
npm run lint
```

### Prettier

```bash
npx prettier . --check   # Kontrol
npx prettier . --write   # Düzeltme
```

`.prettierrc` proje kökünde tanımlıdır.

### Typecheck

```bash
npm run typecheck
```

`tsc --noEmit` çalıştırır. Tür hatalarını CI/local'da yakalamak için kullanılır.

---

## shadcn/ui Kullanımı

- Bileşen ekleme: `npx shadcn@latest add <bileşen-adı>`
- Tüm shadcn bileşenleri `components/ui/` altında toplanır.
- shadcn bileşenlerini sarmalayan özel bileşenler `components/` altında ayrı dosyalarda tutulur.
- Tema: `globals.css` içinde CSS değişkenleriyle yönetilir.

---

## Ortam Değişkenleri

- Firebase service account değişkenleri `.env.local` dosyasında saklanır.
- `env.ts` (veya `lib/env.ts`) dosyasında `process.env` okumaları merkezileştirilir, eksik değişkenler için build zamanı hata fırlatılır.
- `.env.local` asla commit edilmez. `.env.example` template olarak repoda bulunur.

---

## Geliştirme Akışı

1. Yeni özellik / düzeltme için branch aç.
2. Bileşenleri / servisleri SOLID prensiplerine uygun yaz.
3. Tip tanımlarını `types/` altında interface olarak tanımla.
4. `npm run typecheck` ile tür kontrolü yap.
5. `npm run lint` ile lint kontrolü yap.
6. `npx prettier . --check` ile format kontrolü yap.
7. PR aç, review al, merge.
