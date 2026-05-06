# Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a balanced CMS dashboard on the home page using existing Firebase users and countries data.

**Architecture:** Keep `app/page.tsx` as the server data boundary. Convert Firebase data into a typed dashboard view model in `lib/dashboard/summary.ts`, then render focused dashboard components under `components/dashboard/`. Use lightweight SVG/CSS charts and restrained Tailwind animations without adding a chart dependency.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4, lucide-react, Firebase Admin SDK.

---

## File Structure

- Create `types/dashboard.ts`: typed dashboard view model shared by summary logic and components.
- Create `lib/dashboard/summary.ts`: pure aggregation functions for KPIs, charts, content health, and leaderboard.
- Create `components/dashboard/dashboard-page.tsx`: page composition and layout.
- Create `components/dashboard/dashboard-kpi-grid.tsx`: KPI card grid.
- Create `components/dashboard/weekly-activity-chart.tsx`: lightweight animated SVG/CSS weekly chart.
- Create `components/dashboard/language-distribution-chart.tsx`: language bars and publish-ratio progress indicator.
- Create `components/dashboard/content-health-panel.tsx`: content quality and localization health list.
- Create `components/dashboard/user-leaderboard.tsx`: top engaged users.
- Modify `app/page.tsx`: fetch `getCmsUsers()` and `getCountries()`, handle errors with `ErrorPanel`, build summary, render dashboard.

---

### Task 1: Dashboard Types

**Files:**

- Create: `types/dashboard.ts`

- [ ] **Step 1: Create dashboard view-model interfaces**

Create `types/dashboard.ts` with:

```ts
export interface DashboardKpi {
  id: string;
  label: string;
  value: string;
  detail: string;
}

export interface DashboardWeeklyActivityPoint {
  date: string;
  label: string;
  xp: number;
  completedLessons: number;
}

export interface DashboardLanguageSegment {
  language: string;
  users: number;
  percentage: number;
}

export interface DashboardContentHealthItem {
  id: string;
  label: string;
  value: string;
  detail: string;
  tone: "neutral" | "success" | "warning";
}

export interface DashboardLeaderboardUser {
  uid: string;
  name: string;
  email: string | null;
  totalXp: number;
  weeklyXp: number;
  streakDays: number;
  level: number;
}

export interface DashboardSummary {
  generatedAt: string;
  kpis: DashboardKpi[];
  weeklyActivity: DashboardWeeklyActivityPoint[];
  languageDistribution: DashboardLanguageSegment[];
  countryPublishRatio: number;
  publishedCountries: number;
  totalCountries: number;
  contentHealth: DashboardContentHealthItem[];
  leaderboard: DashboardLeaderboardUser[];
}
```

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`

Expected: PASS. The new type file should not affect emitted behavior.

- [ ] **Step 3: Commit**

```bash
git add types/dashboard.ts
git commit -m "feat: add dashboard view model types"
```

---

### Task 2: Dashboard Summary Aggregation

**Files:**

- Create: `lib/dashboard/summary.ts`
- Read: `types/user.ts`
- Read: `types/country.ts`
- Read: `types/dashboard.ts`

- [ ] **Step 1: Implement pure dashboard aggregation**

Create `lib/dashboard/summary.ts` with:

```ts
import type { Country } from "@/types/country";
import type {
  DashboardContentHealthItem,
  DashboardLanguageSegment,
  DashboardLeaderboardUser,
  DashboardSummary,
  DashboardWeeklyActivityPoint,
} from "@/types/dashboard";
import type { CmsUser, WeeklyActivityEntry } from "@/types/user";

const REQUIRED_LOCALIZATIONS = ["en", "tr"];
const WEEKDAY_FORMATTER = new Intl.DateTimeFormat("tr-TR", { weekday: "short" });
const NUMBER_FORMATTER = new Intl.NumberFormat("tr-TR");

function formatNumber(value: number): string {
  return NUMBER_FORMATTER.format(Math.round(value));
}

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getLastSevenDays(): DashboardWeeklyActivityPoint[] {
  const today = new Date();

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = toDateKey(date);

    return {
      date: key,
      label: WEEKDAY_FORMATTER.format(date),
      xp: 0,
      completedLessons: 0,
    };
  });
}

function addWeeklyActivity(
  points: DashboardWeeklyActivityPoint[],
  weeklyActivity: WeeklyActivityEntry[] | undefined,
) {
  const pointByDate = new Map(points.map((point) => [point.date, point]));

  weeklyActivity?.forEach((entry) => {
    if (!entry.date) {
      return;
    }

    const point = pointByDate.get(entry.date.slice(0, 10));

    if (!point) {
      return;
    }

    point.xp += typeof entry.xp === "number" ? entry.xp : 0;
    point.completedLessons +=
      typeof entry.completedLessonCount === "number" ? entry.completedLessonCount : 0;
  });
}

function getLanguageDistribution(users: CmsUser[]): DashboardLanguageSegment[] {
  const counts = new Map<string, number>();
  const profiledUsers = users.filter((user) => user.profile);

  profiledUsers.forEach((user) => {
    const language = user.profile?.contentLanguage || "belirsiz";
    counts.set(language, (counts.get(language) ?? 0) + 1);
  });

  return Array.from(counts.entries())
    .map(([language, count]) => ({
      language,
      users: count,
      percentage: profiledUsers.length > 0 ? Math.round((count / profiledUsers.length) * 100) : 0,
    }))
    .sort((a, b) => b.users - a.users);
}

function getMissingLocalizationCount(countries: Country[]): number {
  return countries.filter((country) => {
    const languages = new Set(country.localizations.map((localization) => localization.lang));
    return REQUIRED_LOCALIZATIONS.some((language) => !languages.has(language));
  }).length;
}

function getLeaderboard(users: CmsUser[]): DashboardLeaderboardUser[] {
  return users
    .filter((user) => user.profile)
    .map((user) => ({
      uid: user.uid,
      name: user.displayName || user.email || user.uid,
      email: user.email,
      totalXp: user.profile?.totalXp ?? 0,
      weeklyXp: user.profile?.weeklyXp ?? 0,
      streakDays: user.profile?.streakDays ?? 0,
      level: user.profile?.level ?? 1,
    }))
    .sort((a, b) => {
      if (b.weeklyXp !== a.weeklyXp) {
        return b.weeklyXp - a.weeklyXp;
      }

      if (b.streakDays !== a.streakDays) {
        return b.streakDays - a.streakDays;
      }

      return b.totalXp - a.totalXp;
    })
    .slice(0, 5);
}

function getContentHealth(countries: Country[]): DashboardContentHealthItem[] {
  const publishedCountries = countries.filter((country) => country.isPublished).length;
  const missingLocalizations = getMissingLocalizationCount(countries);
  const regions = new Set(countries.map((country) => country.region).filter(Boolean));

  return [
    {
      id: "countries",
      label: "Ülke içeriği",
      value: `${publishedCountries}/${countries.length}`,
      detail: "Yayındaki ülke sayısı",
      tone: publishedCountries === countries.length && countries.length > 0 ? "success" : "neutral",
    },
    {
      id: "localizations",
      label: "Lokalizasyon",
      value: formatNumber(missingLocalizations),
      detail: "TR veya EN çevirisi eksik ülke",
      tone: missingLocalizations > 0 ? "warning" : "success",
    },
    {
      id: "regions",
      label: "Bölge kapsamı",
      value: formatNumber(regions.size),
      detail: "Tanımlı bölge",
      tone: regions.size > 0 ? "success" : "neutral",
    },
  ];
}

export function createDashboardSummary(users: CmsUser[], countries: Country[]): DashboardSummary {
  const activeUsers = users.filter((user) => !user.disabled).length;
  const profiledUsers = users.filter((user) => user.profile);
  const weeklyXp = profiledUsers.reduce((total, user) => total + (user.profile?.weeklyXp ?? 0), 0);
  const averageStreak =
    profiledUsers.length > 0
      ? profiledUsers.reduce((total, user) => total + (user.profile?.streakDays ?? 0), 0) /
        profiledUsers.length
      : 0;
  const publishedCountries = countries.filter((country) => country.isPublished).length;
  const missingLocalizations = getMissingLocalizationCount(countries);
  const weeklyActivity = getLastSevenDays();

  users.forEach((user) => addWeeklyActivity(weeklyActivity, user.profile?.weeklyActivity));

  return {
    generatedAt: new Date().toISOString(),
    kpis: [
      {
        id: "users",
        label: "Toplam kullanıcı",
        value: formatNumber(users.length),
        detail: `${formatNumber(activeUsers)} aktif hesap`,
      },
      {
        id: "profiles",
        label: "Profil dokümanı",
        value: formatNumber(profiledUsers.length),
        detail: `${formatNumber(users.length - profiledUsers.length)} eksik profil`,
      },
      {
        id: "weekly-xp",
        label: "Haftalık XP",
        value: formatNumber(weeklyXp),
        detail: "Kullanıcı profillerinden",
      },
      {
        id: "streak",
        label: "Ortalama seri",
        value: formatNumber(averageStreak),
        detail: "Gün bazında",
      },
      {
        id: "published-countries",
        label: "Yayındaki ülkeler",
        value: `${formatNumber(publishedCountries)}/${formatNumber(countries.length)}`,
        detail: "Ülke koleksiyonu",
      },
      {
        id: "missing-localizations",
        label: "Eksik lokalizasyon",
        value: formatNumber(missingLocalizations),
        detail: "TR/EN kontrolü",
      },
    ],
    weeklyActivity,
    languageDistribution: getLanguageDistribution(users),
    countryPublishRatio:
      countries.length > 0 ? Math.round((publishedCountries / countries.length) * 100) : 0,
    publishedCountries,
    totalCountries: countries.length,
    contentHealth: getContentHealth(countries),
    leaderboard: getLeaderboard(users),
  };
}
```

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`

Expected: PASS. If TypeScript reports import or optional property issues, fix only `lib/dashboard/summary.ts` and `types/dashboard.ts`.

- [ ] **Step 3: Commit**

```bash
git add lib/dashboard/summary.ts types/dashboard.ts
git commit -m "feat: aggregate dashboard summary data"
```

---

### Task 3: Dashboard Presentation Components

**Files:**

- Create: `components/dashboard/dashboard-kpi-grid.tsx`
- Create: `components/dashboard/weekly-activity-chart.tsx`
- Create: `components/dashboard/language-distribution-chart.tsx`
- Create: `components/dashboard/content-health-panel.tsx`
- Create: `components/dashboard/user-leaderboard.tsx`
- Create: `components/dashboard/dashboard-page.tsx`

- [ ] **Step 1: Create KPI grid component**

Create `components/dashboard/dashboard-kpi-grid.tsx` with:

```tsx
import type { DashboardKpi } from "@/types/dashboard";

export function DashboardKpiGrid({ kpis }: { kpis: DashboardKpi[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
      {kpis.map((kpi, index) => (
        <div
          key={kpi.id}
          className="animate-in fade-in slide-in-from-bottom-2 hover:border-primary/40 rounded-md border p-4 transition-colors"
          style={{ animationDelay: `${index * 60}ms` }}
        >
          <div className="text-muted-foreground text-sm">{kpi.label}</div>
          <div className="mt-2 text-2xl font-semibold tabular-nums">{kpi.value}</div>
          <div className="text-muted-foreground mt-1 text-xs">{kpi.detail}</div>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Create weekly activity chart**

Create `components/dashboard/weekly-activity-chart.tsx` with:

```tsx
import type { DashboardWeeklyActivityPoint } from "@/types/dashboard";

function getMax(points: DashboardWeeklyActivityPoint[]) {
  return Math.max(1, ...points.map((point) => Math.max(point.xp, point.completedLessons)));
}

export function WeeklyActivityChart({ points }: { points: DashboardWeeklyActivityPoint[] }) {
  const max = getMax(points);
  const hasData = points.some((point) => point.xp > 0 || point.completedLessons > 0);

  return (
    <section className="rounded-md border p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold">Haftalık aktivite</h2>
          <p className="text-muted-foreground mt-1 text-sm">XP ve tamamlanan ders eğilimi.</p>
        </div>
        <div className="text-muted-foreground flex gap-3 text-xs">
          <span className="inline-flex items-center gap-1">
            <span className="bg-primary h-2 w-2 rounded-full" />
            XP
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="bg-chart-2 h-2 w-2 rounded-full" />
            Ders
          </span>
        </div>
      </div>

      {hasData ? (
        <div className="mt-6 grid h-64 grid-cols-7 items-end gap-3">
          {points.map((point, index) => {
            const xpHeight = Math.max(8, (point.xp / max) * 100);
            const lessonHeight = Math.max(8, (point.completedLessons / max) * 100);

            return (
              <div key={point.date} className="flex h-full flex-col justify-end gap-2">
                <div className="flex flex-1 items-end justify-center gap-1">
                  <div
                    className="bg-primary animate-in fade-in slide-in-from-bottom-4 w-3 rounded-t-sm"
                    style={{ height: `${xpHeight}%`, animationDelay: `${index * 70}ms` }}
                    title={`${point.xp} XP`}
                  />
                  <div
                    className="bg-chart-2 animate-in fade-in slide-in-from-bottom-4 w-3 rounded-t-sm"
                    style={{ height: `${lessonHeight}%`, animationDelay: `${index * 70 + 40}ms` }}
                    title={`${point.completedLessons} ders`}
                  />
                </div>
                <div className="text-muted-foreground text-center text-xs">{point.label}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-muted-foreground mt-6 flex h-64 items-center justify-center rounded-md border border-dashed text-sm">
          Son 7 gün için aktivite verisi yok.
        </div>
      )}
    </section>
  );
}
```

- [ ] **Step 3: Create language distribution chart**

Create `components/dashboard/language-distribution-chart.tsx` with:

```tsx
import type { DashboardLanguageSegment } from "@/types/dashboard";

export function LanguageDistributionChart({
  segments,
  countryPublishRatio,
  publishedCountries,
  totalCountries,
}: {
  segments: DashboardLanguageSegment[];
  countryPublishRatio: number;
  publishedCountries: number;
  totalCountries: number;
}) {
  return (
    <section className="rounded-md border p-5">
      <h2 className="font-semibold">Dağılımlar</h2>
      <div className="mt-5 space-y-5">
        <div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Ülke yayın oranı</span>
            <span className="font-medium tabular-nums">
              {publishedCountries}/{totalCountries}
            </span>
          </div>
          <div className="bg-muted mt-2 h-2 overflow-hidden rounded-full">
            <div
              className="bg-primary animate-in fade-in h-full rounded-full"
              style={{ width: `${countryPublishRatio}%` }}
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-muted-foreground text-sm">Kullanıcı dili</div>
          {segments.length > 0 ? (
            segments.map((segment) => (
              <div key={segment.language} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium uppercase">{segment.language}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {segment.users} kullanıcı · %{segment.percentage}
                  </span>
                </div>
                <div className="bg-muted h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-chart-3 h-full rounded-full"
                    style={{ width: `${segment.percentage}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="text-muted-foreground rounded-md border border-dashed p-4 text-sm">
              Dil dağılımı için profil verisi yok.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Create content health panel**

Create `components/dashboard/content-health-panel.tsx` with:

```tsx
import { AlertTriangle, CheckCircle2, Circle } from "lucide-react";
import type { DashboardContentHealthItem } from "@/types/dashboard";

const toneIcon = {
  neutral: Circle,
  success: CheckCircle2,
  warning: AlertTriangle,
};

const toneClass = {
  neutral: "text-muted-foreground",
  success: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
};

export function ContentHealthPanel({ items }: { items: DashboardContentHealthItem[] }) {
  return (
    <section className="rounded-md border p-5">
      <h2 className="font-semibold">İçerik sağlığı</h2>
      <div className="mt-4 divide-y">
        {items.map((item) => {
          const Icon = toneIcon[item.tone];

          return (
            <div key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <Icon className={toneClass[item.tone]} size={18} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <div className="font-medium">{item.label}</div>
                <div className="text-muted-foreground text-sm">{item.detail}</div>
              </div>
              <div className="font-semibold tabular-nums">{item.value}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Create user leaderboard**

Create `components/dashboard/user-leaderboard.tsx` with:

```tsx
import type { DashboardLeaderboardUser } from "@/types/dashboard";

function getInitial(name: string) {
  return name.slice(0, 1).toLocaleUpperCase("tr-TR");
}

export function UserLeaderboard({ users }: { users: DashboardLeaderboardUser[] }) {
  return (
    <section className="rounded-md border p-5">
      <h2 className="font-semibold">Aktif kullanıcılar</h2>
      <div className="mt-4 space-y-3">
        {users.length > 0 ? (
          users.map((user, index) => (
            <div key={user.uid} className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground flex h-9 w-9 items-center justify-center rounded-md text-sm font-semibold">
                {getInitial(user.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{user.name}</div>
                <div className="text-muted-foreground truncate text-xs">
                  {user.email ?? user.uid}
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold tabular-nums">{user.weeklyXp} XP</div>
                <div className="text-muted-foreground text-xs tabular-nums">
                  #{index + 1} · {user.streakDays} gün
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-muted-foreground rounded-md border border-dashed p-4 text-sm">
            Liderlik için kullanıcı profili yok.
          </div>
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Create dashboard page composition**

Create `components/dashboard/dashboard-page.tsx` with:

```tsx
import { ContentHealthPanel } from "@/components/dashboard/content-health-panel";
import { DashboardKpiGrid } from "@/components/dashboard/dashboard-kpi-grid";
import { LanguageDistributionChart } from "@/components/dashboard/language-distribution-chart";
import { UserLeaderboard } from "@/components/dashboard/user-leaderboard";
import { WeeklyActivityChart } from "@/components/dashboard/weekly-activity-chart";
import type { DashboardSummary } from "@/types/dashboard";

function formatGeneratedAt(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function DashboardPage({ summary }: { summary: DashboardSummary }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Kullanıcı aktivitesi, içerik yayını ve CMS sağlık durumu.
          </p>
        </div>
        <div className="text-muted-foreground text-sm">
          Son güncelleme: {formatGeneratedAt(summary.generatedAt)}
        </div>
      </div>

      <DashboardKpiGrid kpis={summary.kpis} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <WeeklyActivityChart points={summary.weeklyActivity} />
        <LanguageDistributionChart
          segments={summary.languageDistribution}
          countryPublishRatio={summary.countryPublishRatio}
          publishedCountries={summary.publishedCountries}
          totalCountries={summary.totalCountries}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ContentHealthPanel items={summary.contentHealth} />
        <UserLeaderboard users={summary.leaderboard} />
      </div>
    </div>
  );
}
```

- [ ] **Step 7: Run typecheck**

Run: `npm run typecheck`

Expected: PASS. Fix only dashboard component import, JSX, or type errors.

- [ ] **Step 8: Commit**

```bash
git add components/dashboard
git commit -m "feat: add dashboard presentation components"
```

---

### Task 4: Home Page Integration

**Files:**

- Modify: `app/page.tsx`
- Read: `components/common/error-panel.tsx`
- Read: `lib/firebase/users.ts`
- Read: `lib/firebase/countries.ts`
- Read: `lib/dashboard/summary.ts`

- [ ] **Step 1: Replace empty home page with Firebase-backed dashboard**

Replace `app/page.tsx` with:

```tsx
import { AlertCircle } from "lucide-react";
import { ErrorPanel } from "@/components/common/error-panel";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { createDashboardSummary } from "@/lib/dashboard/summary";
import { getCountries } from "@/lib/firebase/countries";
import { getCmsUsers } from "@/lib/firebase/users";
import type { Country } from "@/types/country";
import type { CmsUser } from "@/types/user";

export default async function HomePage() {
  let users: CmsUser[] = [];
  let countries: Country[] = [];
  let errorMessage: string | null = null;

  try {
    [users, countries] = await Promise.all([getCmsUsers(), getCountries()]);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Beklenmeyen bir Firebase hatası oluştu.";
  }

  if (errorMessage) {
    return <ErrorPanel title="Dashboard yüklenemedi" message={errorMessage} icon={AlertCircle} />;
  }

  return <DashboardPage summary={createDashboardSummary(users, countries)} />;
}
```

- [ ] **Step 2: Run typecheck**

Run: `npm run typecheck`

Expected: PASS.

- [ ] **Step 3: Run lint**

Run: `npm run lint`

Expected: PASS.

- [ ] **Step 4: Run Prettier check**

Run: `npx prettier . --check`

Expected: PASS. If formatting fails, run `npx prettier . --write`, then repeat the check.

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx components/dashboard lib/dashboard types/dashboard.ts
git commit -m "feat: build Firebase dashboard home page"
```

---

### Task 5: Manual Verification

**Files:**

- Verify: `app/page.tsx`
- Verify: `components/dashboard/*`

- [ ] **Step 1: Start the dev server**

Run: `npm run dev`

Expected: Next.js starts and prints a local URL, usually `http://localhost:3000`.

- [ ] **Step 2: Open the home page**

Visit `/`.

Expected:

- Page title says `Dashboard`.
- KPI cards render in a responsive grid.
- Weekly chart renders bars or an empty state.
- Language distribution renders bars or an empty state.
- Content health and leaderboard panels render.

- [ ] **Step 3: Verify mobile layout**

Resize to a mobile viewport.

Expected:

- KPI cards stack without text overlap.
- Chart panels stack vertically.
- Sidebar/mobile shell still works.

- [ ] **Step 4: Verify dark mode**

Toggle the app theme if available.

Expected:

- Chart colors, borders, warning/success states, and text remain readable.

- [ ] **Step 5: Stop dev server**

Stop the running server with `Ctrl+C`.

Expected: No long-running server process remains from this task.

---

## Self-Review

- Spec coverage: KPIs, weekly activity chart, language distribution, content health, leaderboard, animations, empty states, and single dashboard error state are covered.
- Scope: The plan does not add analytics persistence, real-time listeners, editable widgets, or new chart dependencies.
- Type consistency: Dashboard summary properties match the component props defined in this plan.
- Verification: Typecheck, lint, Prettier, and manual UI checks are included.
