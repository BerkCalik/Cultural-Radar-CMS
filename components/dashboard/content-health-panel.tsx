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
              <div className="shrink-0 text-right font-semibold tabular-nums">{item.value}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
