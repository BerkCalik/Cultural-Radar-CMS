import { AlertCircle } from "lucide-react";
import { AiContentCreatorClient } from "@/components/ai-content-creator/ai-content-creator-client";
import { ErrorPanel } from "@/components/common/error-panel";
import { getCountries } from "@/lib/firebase/countries";
import type { Country } from "@/types/country";

export default async function AiContentCreatorPage() {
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
        <h1 className="text-2xl font-bold">AI Content Creator</h1>
        <p className="text-muted-foreground mt-2">
          Mobil uygulama için Türkçe ve İngilizce micro-learning içerikleri üretin.
        </p>
      </div>

      {errorMessage ? (
        <ErrorPanel title="Ülkeler yüklenemedi" message={errorMessage} icon={AlertCircle} />
      ) : (
        <AiContentCreatorClient countries={countries} />
      )}
    </div>
  );
}
