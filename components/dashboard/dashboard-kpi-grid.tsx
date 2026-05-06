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
