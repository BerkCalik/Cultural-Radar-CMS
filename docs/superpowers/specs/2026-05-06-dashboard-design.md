# Dashboard Design

## Goal

Build a balanced CMS dashboard for the home page that gives administrators a fast view of user activity, content publishing health, and actionable data quality issues.

The dashboard should use the existing Firestore schema and current service patterns. It should feel like an operational CMS screen, not a marketing landing page.

## Scope

The first version includes:

- KPI cards for users, activity, and content publishing.
- Lightweight charts for weekly activity and content distribution.
- Content health panels for publishing and localization status.
- A small leaderboard for high-value user engagement signals.
- Subtle mount and hover animations.

Out of scope for the first version:

- Historical persistence beyond fields already available in Firestore.
- Editable dashboard widgets.
- Real-time listeners.
- New analytics collections.

## Data Sources

Use existing Firebase Admin server-side access.

Initial data can come from:

- `users`: Auth users enriched with Firestore profiles through `getCmsUsers`.
- `users/{userId}.weeklyActivity`: XP and completed lesson counts for recent activity charts.
- `countries`: country publishing status, region distribution, and localization completeness through `getCountries`.

Future extensions can add services for:

- `paths`
- `lessons`
- `quizzes`
- `badges`

Those should be separate Firebase service modules under `lib/firebase/`, matching the current countries/users pattern.

## Layout

The home page remains an App Router server component that fetches dashboard data and passes prepared view models into focused components.

Top section:

- Page title: `Dashboard`
- Short description: `Kullanıcı aktivitesi, içerik yayını ve CMS sağlık durumu.`
- Last updated timestamp derived at render time.

KPI grid:

- Total users.
- Active users.
- Weekly XP total.
- Average streak.
- Published countries over total countries.
- Missing localizations.

Main charts:

- Wide weekly activity chart showing XP bars and completed lesson trend.
- Side panel for language distribution and country publish ratio.

Operations section:

- Content health list for countries, publishing state, and localization gaps.
- Leaderboard for highest XP or longest streak users.

## Components

Suggested component split:

- `components/dashboard/dashboard-page.tsx`
- `components/dashboard/dashboard-kpi-grid.tsx`
- `components/dashboard/weekly-activity-chart.tsx`
- `components/dashboard/language-distribution-chart.tsx`
- `components/dashboard/content-health-panel.tsx`
- `components/dashboard/user-leaderboard.tsx`
- `lib/dashboard/summary.ts`
- `types/dashboard.ts`

Server-only data access stays in `app/page.tsx` and `lib/firebase/*`. Pure aggregation logic goes into `lib/dashboard/summary.ts` so it can be typechecked and tested independently.

## Charts And Animation

Use lightweight custom SVG/CSS charts for the first version.

Reasons:

- No new chart dependency is required.
- The dashboard needs simple operational visualizations.
- Server-prepared data can render quickly with small client components only where animation is needed.

Animations should be restrained:

- KPI cards use staggered fade and slight slide-in.
- Chart bars animate height on mount.
- Progress indicators animate from zero to current value.
- Hover states use small elevation or border-color changes.

Do not animate table layout or large page sections in a way that shifts content.

## Error And Empty States

Use the existing `ErrorPanel` pattern for Firebase failures.

If one source fails, the first version can show a single dashboard error state. A later version can split errors by widget if partial dashboard rendering becomes important.

Empty states:

- No users: show zeroed KPIs and a user leaderboard empty state.
- No countries: show zeroed content KPIs and a content health empty state.
- No weekly activity: render an empty chart frame with a short message.

## Testing And Verification

Run:

- `npm run typecheck`
- `npm run lint`
- `npx prettier . --check`

Manual UI verification:

- Desktop layout inside the existing app shell.
- Mobile layout with stacked cards and charts.
- Dark mode contrast.
- Empty and error states.

## Open Decisions

Use custom SVG/CSS charts in the first implementation. Add a chart library later only if dashboard analytics become more complex than the initial KPIs and simple distributions.
