# Admin Panel Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build sidebar + topbar admin shell with Zustand state, shadcn/ui primitives, and 7 placeholder route pages.

**Architecture:** Client-side `AppShell` wraps a flexbox layout (`Sidebar` + content area), driven by two Zustand stores (`useSidebarStore`, `useThemeStore`). Mobile uses fixed-position overlay sidebar with backdrop. Each menu item maps to a Next.js route.

**Tech Stack:** Next.js 16 (App Router), Tailwind CSS v4, shadcn/ui, Zustand, lucide-react, clsx + tailwind-merge

---

## File Map

| File                           | Responsibility                                         |
| ------------------------------ | ------------------------------------------------------ |
| `stores/sidebar.ts`            | Sidebar open/close state                               |
| `stores/theme.ts`              | Dark/light theme, localStorage persistence             |
| `components/AppShell.tsx`      | Root client wrapper, flexbox layout, theme application |
| `components/TopBar.tsx`        | App name, hamburger (mobile), username, theme toggle   |
| `components/Sidebar.tsx`       | Menu list container, collapse/expand                   |
| `components/SidebarItem.tsx`   | Single menu link, active state via usePathname         |
| `components/MobileOverlay.tsx` | Backdrop click-to-close on mobile                      |
| `app/layout.tsx`               | Server root layout, wraps AppShell + children          |
| `app/page.tsx`                 | Anasayfa (home)                                        |
| `app/users/page.tsx`           | Kullanıcılar                                           |
| `app/countries/page.tsx`       | Ülkeler                                                |
| `app/paths/page.tsx`           | Yollar                                                 |
| `app/lessons/page.tsx`         | Dersler                                                |
| `app/quizzes/page.tsx`         | Quizler                                                |
| `app/badges/page.tsx`          | Badgeler                                               |

---

### Task 1: Install dependencies

**Files:**

- Modify: `package.json`

- [ ] **Step 1: Install Zustand, lucide-react, clsx, tailwind-merge**

```bash
npm install zustand lucide-react clsx tailwind-merge
```

- [ ] **Step 2: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add zustand, lucide-react, clsx, tailwind-merge"
```

---

### Task 2: Init shadcn/ui

**Files:**

- Create: `components.json` (generated)
- Create: `lib/utils.ts` (generated)
- Modify: `app/globals.css` (updated with CSS variables)

- [ ] **Step 1: Run shadcn init**

```bash
npx shadcn@latest init --defaults
```

Expected: Creates `components.json`, `lib/utils.ts`, updates `app/globals.css` with `@layer base` and CSS variables.

If interactive prompts appear, accept defaults:

- Style: New York
- Base color: Neutral
- CSS variables: Yes

- [ ] **Step 2: Verify lib/utils.ts exists and exports `cn`**

Read `lib/utils.ts` — it should contain `cn` function using `clsx` and `tailwind-merge`.

- [ ] **Step 3: Add button component for theme toggle**

```bash
npx shadcn@latest add button
```

- [ ] **Step 4: Commit**

```bash
git add components.json lib/utils.ts components/ui/ app/globals.css
git commit -m "chore: init shadcn/ui and add button component"
```

---

### Task 3: Add prettier config and typecheck script

**Files:**

- Create: `.prettierrc`
- Modify: `package.json`

- [ ] **Step 1: Create .prettierrc**

```json
{
  "semi": true,
  "singleQuote": false,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

- [ ] **Step 2: Install prettier and tailwindcss plugin**

```bash
npm install --save-dev prettier prettier-plugin-tailwindcss
```

- [ ] **Step 3: Add typecheck script to package.json**

Add to `"scripts"` in package.json:

```json
"typecheck": "tsc --noEmit"
```

- [ ] **Step 4: Run typecheck to confirm it works**

```bash
npm run typecheck
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add .prettierrc package.json package-lock.json
git commit -m "chore: add prettier config and typecheck script"
```

---

### Task 4: Create Zustand stores

**Files:**

- Create: `stores/sidebar.ts`
- Create: `stores/theme.ts`

- [ ] **Step 1: Create `stores/sidebar.ts`**

```ts
import { create } from "zustand";

interface SidebarState {
  isOpen: boolean;
  toggle: () => void;
  open: () => void;
  close: () => void;
}

export const useSidebarStore = create<SidebarState>()((set) => ({
  isOpen: true,
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
```

- [ ] **Step 2: Create `stores/theme.ts`**

```ts
import { create } from "zustand";

type Theme = "light" | "dark";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem("theme") as Theme | null;
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()((set, get) => {
  const initial = getInitialTheme();
  applyTheme(initial);

  return {
    theme: initial,
    toggleTheme: () => {
      const next = get().theme === "light" ? "dark" : "light";
      localStorage.setItem("theme", next);
      applyTheme(next);
      set({ theme: next });
    },
  };
});
```

- [ ] **Step 3: Run typecheck**

```bash
npm run typecheck
```

Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add stores/
git commit -m "feat: add sidebar and theme Zustand stores"
```

---

### Task 5: Create SidebarItem component

**Files:**

- Create: `components/SidebarItem.tsx`

- [ ] **Step 1: Create `components/SidebarItem.tsx`**

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarItemProps {
  href: string;
  label: string;
  icon: LucideIcon;
  collapsed: boolean;
}

export function SidebarItem({ href, label, icon: Icon, collapsed }: SidebarItemProps) {
  const pathname = usePathname();
  const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <Link
      href={href}
      className={cn(
        "hover:bg-accent hover:text-accent-foreground flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        isActive && "bg-accent text-accent-foreground",
        collapsed && "justify-center px-2",
      )}
    >
      <Icon className="h-5 w-5 shrink-0" />
      {!collapsed && <span>{label}</span>}
    </Link>
  );
}
```

- [ ] **Step 2: Run typecheck**

```bash
npm run typecheck
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add components/SidebarItem.tsx
git commit -m "feat: add SidebarItem component"
```

---

### Task 6: Create Sidebar component

**Files:**

- Create: `components/Sidebar.tsx`

- [ ] **Step 1: Create `components/Sidebar.tsx`**

```tsx
"use client";

import {
  Home,
  Users,
  Globe,
  MapPin,
  BookOpen,
  HelpCircle,
  Award,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useSidebarStore } from "@/stores/sidebar";
import { SidebarItem } from "@/components/SidebarItem";
import { cn } from "@/lib/utils";

const menuItems = [
  { href: "/", label: "Anasayfa", icon: Home },
  { href: "/users", label: "Kullanıcılar", icon: Users },
  { href: "/countries", label: "Ülkeler", icon: Globe },
  { href: "/paths", label: "Yollar", icon: MapPin },
  { href: "/lessons", label: "Dersler", icon: BookOpen },
  { href: "/quizzes", label: "Quizler", icon: HelpCircle },
  { href: "/badges", label: "Badgeler", icon: Award },
];

export function Sidebar() {
  const { isOpen, toggle } = useSidebarStore();
  const collapsed = !isOpen;

  return (
    <>
      {/* Mobile sidebar */}
      <aside
        className={cn(
          "bg-background fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r transition-transform duration-200 md:hidden",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center justify-between border-b px-4">
          <span className="font-semibold">Cultural Radar</span>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {menuItems.map((item) => (
            <SidebarItem
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              collapsed={false}
            />
          ))}
        </nav>
      </aside>

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "bg-background hidden border-r transition-all duration-200 md:flex md:flex-col",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <div className="flex h-14 items-center border-b px-4">
          {!collapsed && <span className="font-semibold">Cultural Radar</span>}
          <button
            onClick={toggle}
            className={cn("hover:bg-accent ml-auto rounded-md p-1", collapsed && "mx-auto")}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {menuItems.map((item) => (
            <SidebarItem
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              collapsed={collapsed}
            />
          ))}
        </nav>
      </aside>
    </>
  );
}
```

- [ ] **Step 2: Run typecheck**

```bash
npm run typecheck
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add components/Sidebar.tsx
git commit -m "feat: add Sidebar component"
```

---

### Task 7: Create MobileOverlay component

**Files:**

- Create: `components/MobileOverlay.tsx`

- [ ] **Step 1: Create `components/MobileOverlay.tsx`**

```tsx
"use client";

import { useSidebarStore } from "@/stores/sidebar";

export function MobileOverlay() {
  const { isOpen, close } = useSidebarStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={close} aria-hidden="true" />
  );
}
```

- [ ] **Step 2: Run typecheck**

```bash
npm run typecheck
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add components/MobileOverlay.tsx
git commit -m "feat: add MobileOverlay component"
```

---

### Task 8: Create TopBar component

**Files:**

- Create: `components/TopBar.tsx`

- [ ] **Step 1: Create `components/TopBar.tsx`**

```tsx
"use client";

import { Menu, Sun, Moon } from "lucide-react";
import { useSidebarStore } from "@/stores/sidebar";
import { useThemeStore } from "@/stores/theme";
import { Button } from "@/components/ui/button";

export function TopBar() {
  const { toggle } = useSidebarStore();
  const { theme, toggleTheme } = useThemeStore();

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={toggle}
        aria-label="Menüyü aç"
      >
        <Menu className="h-5 w-5" />
      </Button>
      <span className="hidden text-sm font-semibold md:block">Cultural Radar</span>
      <div className="ml-auto flex items-center gap-3">
        <span className="text-muted-foreground text-sm">Admin</span>
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Temayı değiştir">
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Run typecheck**

```bash
npm run typecheck
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add components/TopBar.tsx
git commit -m "feat: add TopBar component"
```

---

### Task 9: Create AppShell component

**Files:**

- Create: `components/AppShell.tsx`

- [ ] **Step 1: Create `components/AppShell.tsx`**

```tsx
"use client";

import { useEffect } from "react";
import { useSidebarStore } from "@/stores/sidebar";
import { useThemeStore } from "@/stores/theme";
import { TopBar } from "@/components/TopBar";
import { Sidebar } from "@/components/Sidebar";
import { MobileOverlay } from "@/components/MobileOverlay";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { open } = useSidebarStore();

  // Trigger theme store initialization
  useThemeStore();

  // Auto-open sidebar on resize to desktop
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches) open();
    };
    handleChange(mql);
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, [open]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
      <MobileOverlay />
    </div>
  );
}
```

- [ ] **Step 2: Run typecheck**

```bash
npm run typecheck
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add components/AppShell.tsx
git commit -m "feat: add AppShell component"
```

---

### Task 10: Update layout.tsx and page.tsx

**Files:**

- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Update `app/layout.tsx`**

Replace entire file:

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cultural Radar CMS",
  description: "Cultural Radar içerik yönetim sistemi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Update `app/page.tsx`**

Replace entire file:

```tsx
export default function HomePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Anasayfa</h1>
      <p className="text-muted-foreground mt-2">Cultural Radar CMS&apos;ye hoş geldiniz.</p>
    </div>
  );
}
```

- [ ] **Step 3: Run typecheck**

```bash
npm run typecheck
```

Expected: No errors.

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/page.tsx
git commit -m "feat: integrate AppShell into layout, update home page"
```

---

### Task 11: Create route pages

**Files:**

- Create: `app/users/page.tsx`
- Create: `app/countries/page.tsx`
- Create: `app/paths/page.tsx`
- Create: `app/lessons/page.tsx`
- Create: `app/quizzes/page.tsx`
- Create: `app/badges/page.tsx`

- [ ] **Step 1: Create `app/users/page.tsx`**

```tsx
export default function UsersPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Kullanıcılar</h1>
      <p className="text-muted-foreground mt-2">Kullanıcı listesi burada görüntülenecek.</p>
    </div>
  );
}
```

- [ ] **Step 2: Create `app/countries/page.tsx`**

```tsx
export default function CountriesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Ülkeler</h1>
      <p className="text-muted-foreground mt-2">Ülke listesi burada görüntülenecek.</p>
    </div>
  );
}
```

- [ ] **Step 3: Create `app/paths/page.tsx`**

```tsx
export default function PathsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Yollar</h1>
      <p className="text-muted-foreground mt-2">Yol listesi burada görüntülenecek.</p>
    </div>
  );
}
```

- [ ] **Step 4: Create `app/lessons/page.tsx`**

```tsx
export default function LessonsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Dersler</h1>
      <p className="text-muted-foreground mt-2">Ders listesi burada görüntülenecek.</p>
    </div>
  );
}
```

- [ ] **Step 5: Create `app/quizzes/page.tsx`**

```tsx
export default function QuizzesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Quizler</h1>
      <p className="text-muted-foreground mt-2">Quiz listesi burada görüntülenecek.</p>
    </div>
  );
}
```

- [ ] **Step 6: Create `app/badges/page.tsx`**

```tsx
export default function BadgesPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Badgeler</h1>
      <p className="text-muted-foreground mt-2">Badge listesi burada görüntülenecek.</p>
    </div>
  );
}
```

- [ ] **Step 7: Run typecheck**

```bash
npm run typecheck
```

Expected: No errors.

- [ ] **Step 8: Commit**

```bash
git add app/users/ app/countries/ app/paths/ app/lessons/ app/quizzes/ app/badges/
git commit -m "feat: add placeholder route pages for all menu items"
```

---

### Task 12: Verify everything

- [ ] **Step 1: Run typecheck**

```bash
npm run typecheck
```

Expected: No errors.

- [ ] **Step 2: Run lint**

```bash
npm run lint
```

Expected: No errors (or only warnings).

- [ ] **Step 3: Run dev server and test manually**

```bash
npm run dev
```

Open `http://localhost:3000` and verify:

- Sidebar visible with all 7 menu items (icons + text)
- Desktop collapse toggle works (chevron button)
- Mobile hamburger menu appears below 768px
- Theme toggle switches dark/light
- Clicking each menu item navigates to the correct route
- Active menu item highlighted
- Mobile overlay closes sidebar on click

- [ ] **Step 4: Commit any final fixes**

```bash
git add -A
git commit -m "chore: final verification fixes"
```
