"use client";

import { Globe2, Pencil, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import type { Country } from "@/types/country";
import { StatCard } from "@/components/common/stat-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { CountryForm } from "@/components/countries/country-form";
import { getCountryRegionText } from "@/lib/countries/regions";

interface CountriesTableProps {
  countries: Country[];
}

function formatDate(value: string | null) {
  if (!value) {
    return "-";
  }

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

function getPrimaryLocalization(country: Country) {
  return (
    country.localizations.find((localization) => localization.lang === "tr") ??
    country.localizations[0] ??
    null
  );
}

function PublishBadge({ isPublished }: { isPublished: boolean }) {
  return isPublished ? <Badge>Yayında</Badge> : <Badge variant="outline">Taslak</Badge>;
}

export function CountriesTable({ countries }: CountriesTableProps) {
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const selectedCountry = useMemo(
    () => countries.find((country) => country.id === selectedCountryId) ?? null,
    [countries, selectedCountryId],
  );

  const publishedCount = countries.filter((country) => country.isPublished).length;
  const localizationCount = countries.reduce(
    (total, country) => total + country.localizations.length,
    0,
  );
  const formTitle = selectedCountry ? "Ülkeyi düzenle" : "Yeni ülke";

  function openCreateForm() {
    setSelectedCountryId(null);
    setIsFormOpen(true);
  }

  function openEditForm(countryId: string) {
    setSelectedCountryId(countryId);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setSelectedCountryId(null);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Toplam ülke" value={countries.length} />
        <StatCard label="Yayındaki ülke" value={publishedCount} />
        <StatCard label="Localization" value={localizationCount} />
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Ülke listesi</h2>
        <Button variant="outline" onClick={openCreateForm}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          Yeni ülke
        </Button>
      </div>

      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);

          if (!open) {
            setSelectedCountryId(null);
          }
        }}
      >
        <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{formTitle}</DialogTitle>
            <DialogDescription>Ülke ana bilgileri ve localization içerikleri.</DialogDescription>
          </DialogHeader>
          <CountryForm
            key={selectedCountry?.id ?? "create"}
            country={selectedCountry}
            showHeader={false}
            onSaved={closeForm}
          />
        </DialogContent>
      </Dialog>

      {countries.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Globe2 aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Ülke bulunamadı</EmptyTitle>
            <EmptyDescription>Firestore countries koleksiyonunda kayıt yok.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-md border">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead className="bg-muted/50 text-muted-foreground border-b text-left text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">Ülke</th>
                  <th className="px-4 py-3 font-medium">Durum</th>
                  <th className="px-4 py-3 font-medium">Bölge</th>
                  <th className="px-4 py-3 text-right font-medium">Sıra</th>
                  <th className="px-4 py-3 font-medium">Renk</th>
                  <th className="px-4 py-3 font-medium">Localization</th>
                  <th className="px-4 py-3 font-medium">Güncelleme</th>
                  <th className="px-4 py-3 text-right font-medium">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {countries.map((country) => {
                  const primaryLocalization = getPrimaryLocalization(country);

                  return (
                    <tr key={country.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border">
                            <span
                              className="h-5 w-5 rounded-full"
                              style={{ backgroundColor: country.accentColor || "#111827" }}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-medium">
                              {primaryLocalization?.name || country.countryCode || country.id}
                            </div>
                            <div className="text-muted-foreground truncate text-xs">
                              {country.id} · {country.countryCode}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <PublishBadge isPublished={country.isPublished} />
                      </td>
                      <td className="px-4 py-3">{getCountryRegionText(country.region)}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{country.order}</td>
                      <td className="px-4 py-3 font-mono text-xs">{country.accentColor || "-"}</td>
                      <td className="px-4 py-3">
                        {country.localizations
                          .map((localization) => localization.lang)
                          .join(", ") || "-"}
                      </td>
                      <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">
                        {formatDate(country.updatedAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => openEditForm(country.id)}
                        >
                          <Pencil data-icon="inline-start" aria-hidden="true" />
                          Düzenle
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
