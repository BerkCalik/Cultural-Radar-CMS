import { AlertCircle } from "lucide-react";
import { ErrorPanel } from "@/components/common/error-panel";
import { CountriesTable } from "@/components/countries/countries-table";
import { getCountries } from "@/lib/firebase/countries";
import type { Country } from "@/types/country";

export default async function CountriesPage() {
  let countries: Country[] = [];
  let errorMessage: string | null = null;

  try {
    countries = await getCountries();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Beklenmeyen bir Firebase hatası oluştu.";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Ülkeler</h1>
        <p className="text-muted-foreground mt-2">Ülke içerikleri ve çevirileri.</p>
      </div>

      {errorMessage ? (
        <ErrorPanel title="Ülkeler yüklenemedi" message={errorMessage} icon={AlertCircle} />
      ) : (
        <CountriesTable countries={countries} />
      )}
    </div>
  );
}
