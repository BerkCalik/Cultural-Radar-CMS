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
