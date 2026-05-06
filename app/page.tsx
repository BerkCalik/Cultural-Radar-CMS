import { AlertCircle } from "lucide-react";
import { ErrorPanel } from "@/components/common/error-panel";
import { DashboardPage } from "@/components/dashboard/dashboard-page";
import { createDashboardSummary } from "@/lib/dashboard/summary";
import { getCountries } from "@/lib/firebase/countries";
import { getCmsUsers } from "@/lib/firebase/users";
import type { Country } from "@/types/country";
import type { CmsUser } from "@/types/user";

export const dynamic = "force-dynamic";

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
