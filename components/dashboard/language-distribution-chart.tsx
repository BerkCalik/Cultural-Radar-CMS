import type { DashboardLanguageSegment } from "@/types/dashboard";

function clampPercentage(value: number) {
  return Math.min(100, Math.max(0, value));
}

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
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-muted-foreground">Ülke yayın oranı</span>
            <span className="font-medium tabular-nums">
              {publishedCountries}/{totalCountries}
            </span>
          </div>
          <div className="bg-muted mt-2 h-2 overflow-hidden rounded-full">
            <div
              className="bg-primary animate-in fade-in h-full rounded-full"
              style={{ width: `${clampPercentage(countryPublishRatio)}%` }}
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-muted-foreground text-sm">Kullanıcı dili</div>
          {segments.length > 0 ? (
            segments.map((segment) => (
              <div key={segment.language} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
                  <span className="font-medium uppercase">{segment.language}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {segment.users} kullanıcı · %{segment.percentage}
                  </span>
                </div>
                <div className="bg-muted h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-chart-3 h-full rounded-full"
                    style={{ width: `${clampPercentage(segment.percentage)}%` }}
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
