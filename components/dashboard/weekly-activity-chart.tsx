import type { DashboardWeeklyActivityPoint } from "@/types/dashboard";

function getMax(points: DashboardWeeklyActivityPoint[]) {
  return Math.max(1, ...points.map((point) => Math.max(point.xp, point.completedLessons)));
}

export function WeeklyActivityChart({ points }: { points: DashboardWeeklyActivityPoint[] }) {
  const max = getMax(points);
  const hasData = points.some((point) => point.xp > 0 || point.completedLessons > 0);

  return (
    <section className="rounded-md border p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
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
        <div className="mt-6 grid h-64 grid-cols-7 items-end gap-2 sm:gap-3">
          {points.map((point, index) => {
            const xpHeight = point.xp === 0 ? 0 : Math.max(8, (point.xp / max) * 100);
            const lessonHeight =
              point.completedLessons === 0 ? 0 : Math.max(8, (point.completedLessons / max) * 100);

            return (
              <div key={point.date} className="flex h-full min-w-0 flex-col justify-end gap-2">
                <span className="sr-only">
                  {point.label}: {point.xp} XP, {point.completedLessons} tamamlanan ders
                </span>
                <div className="flex flex-1 items-end justify-center gap-1">
                  <div
                    className="bg-primary animate-in fade-in slide-in-from-bottom-4 w-2 rounded-t-sm sm:w-3"
                    style={{
                      height: `${xpHeight}%`,
                      animationDelay: `${index * 70}ms`,
                    }}
                    title={`${point.xp} XP`}
                  />
                  <div
                    className="bg-chart-2 animate-in fade-in slide-in-from-bottom-4 w-2 rounded-t-sm sm:w-3"
                    style={{
                      height: `${lessonHeight}%`,
                      animationDelay: `${index * 70 + 40}ms`,
                    }}
                    title={`${point.completedLessons} ders`}
                  />
                </div>
                <div className="text-muted-foreground truncate text-center text-xs">
                  {point.label}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-muted-foreground mt-6 flex h-64 items-center justify-center rounded-md border border-dashed px-4 text-center text-sm">
          Son 7 gün için aktivite verisi yok.
        </div>
      )}
    </section>
  );
}
