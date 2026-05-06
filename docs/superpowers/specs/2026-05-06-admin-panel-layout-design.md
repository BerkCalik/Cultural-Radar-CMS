# Admin Panel Layout — Design Spec

**Date:** 2026-05-06
**Status:** Approved
**Context:** Next.js 16 (App Router), fresh Create Next App project

---

## Overview

"Cultural Radar" CMS için sidebar'lı admin panel layout'u. Tüm sayfalar aynı layout'u (sidebar + topbar) paylaşır. Şimdilik sayfa içerikleri boş placeholder'dan ibarettir.

---

## Component Tree

```
RootLayout (server, app/layout.tsx)
└── AppShell (client, components/AppShell.tsx)
    ├── TopBar (components/TopBar.tsx)
    │   ├── Hamburger butonu (sadece mobil)
    │   ├── Uygulama adı: "Cultural Radar"
    │   ├── Kullanıcı adı
    │   └── Dark/light theme toggle
    ├── Sidebar (components/Sidebar.tsx)
    │   └── SidebarItem × 7 (components/SidebarItem.tsx)
    ├── MobileOverlay (components/MobileOverlay.tsx)
    └── <main> content slot ({children})
```

**RootLayout:** Server component. Metadata, font tanımları burada. `<AppShell>`'i render eder, sayfaları `{children}` slot'u olarak iletir.

**AppShell:** `"use client"`. Flexbox layout: sidebar (sabit) + ana alan (kalan). Zustand store'lardan sidebar ve tema durumunu okur.

**TopBar:** Üst çubuk. Mobilde hamburger butonu gösterir, desktop'ta göstermez.

**Sidebar:** Menü listesi. Açıkken ikon + metin (240px), kapalıyken sadece ikon (64px).

**SidebarItem:** `<Link href>` ile yönlendirme. `usePathname()` ile aktif rota tespiti, active style.

**MobileOverlay:** Sidebar mobilde açıkken içerik üstüne tıklanınca sidebar'ı kapatır.

---

## Route Structure

```
app/
├── layout.tsx              → AppShell wrapper
├── page.tsx                → /           (Anasayfa)
├── users/page.tsx          → /users      (Kullanıcılar)
├── countries/page.tsx      → /countries  (Ülkeler)
├── paths/page.tsx          → /paths      (Yollar)
├── lessons/page.tsx        → /lessons    (Dersler)
├── quizzes/page.tsx        → /quizzes    (Quizler)
└── badges/page.tsx         → /badges     (Badgeler)
```

Her sayfa şunları içerir:

- Seçili menüye karşılık gelen başlık (örn. "Kullanıcılar")
- Altında boş placeholder içerik

---

## Zustand Stores

### `useSidebarStore` (`stores/sidebar.ts`)

| Alan       | Tip          | Açıklama                                      |
| ---------- | ------------ | --------------------------------------------- |
| `isOpen`   | `boolean`    | Desktop'ta varsayılan `true`, mobilde `false` |
| `toggle()` | `() => void` | Aç/kapa                                       |
| `open()`   | `() => void` | Aç                                            |
| `close()`  | `() => void` | Kapat                                         |

### `useThemeStore` (`stores/theme.ts`)

| Alan            | Tip                 | Açıklama                          |
| --------------- | ------------------- | --------------------------------- |
| `theme`         | `'light' \| 'dark'` | Başlangıç: `prefers-color-scheme` |
| `toggleTheme()` | `() => void`        | Değiştir, `localStorage`'a yaz    |

---

## Responsive Behavior

| Kırılım            | Sidebar                                        | TopBar hamburger |
| ------------------ | ---------------------------------------------- | ---------------- |
| Desktop (`≥768px`) | Sabit, 240px / 64px toggle                     | Gizli            |
| Mobile (`<768px`)  | `position: fixed`, overlay, başlangıçta kapalı | Görünür          |

**Mobile davranış:**

- Sidebar `z-40`, overlay `z-30`
- Link'e tıklandığında sidebar otomatik kapanır
- Pencere genişliği 768px üstüne çıkarsa sidebar otomatik açılır
- Overlay'e tıklanınca sidebar kapanır

**Collapse:** Desktop'ta toggle ile sidebar 240px ↔ 64px arasında geçiş yapar. 64px modunda sadece ikonlar gösterilir, metin gizlenir.

---

## Theme

- `light` / `dark`, `<html class="dark">` ile Tailwind dark mode
- Sistem teması (`prefers-color-scheme`) varsayılan başlangıç değeri
- Kullanıcı seçimi `localStorage`'a kaydedilir, sayfa yeniden yüklendiğinde okunur
- Theme toggle TopBar'da yer alır

---

## Dependencies

| Paket                     | Amaç                                      |
| ------------------------- | ----------------------------------------- |
| `zustand`                 | Sidebar + theme state                     |
| `lucide-react`            | Sidebar ikonları, hamburger, theme toggle |
| `shadcn/ui`               | Temel UI primitifleri (button, vb.)       |
| `clsx` / `tailwind-merge` | Koşullu class birleştirme                 |

---

## Out of Scope

- Firebase entegrasyonu
- Kullanıcı oturumu (şimdilik kullanıcı adı hard-coded)
- Sayfa içerikleri (placeholder)
- Aktif kullanıcı girişi / auth
