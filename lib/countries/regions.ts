export const countryRegionOptions = [
  { value: "asia", text: "Asya" },
  { value: "europe", text: "Avrupa" },
  { value: "americas", text: "Amerika" },
  { value: "afrika", text: "Afrika" },
] as const;

export type CountryRegionValue = (typeof countryRegionOptions)[number]["value"];

export function normalizeCountryRegion(value: string) {
  return value === "africa" ? "afrika" : value;
}

export function getCountryRegionText(value: string) {
  const normalizedValue = normalizeCountryRegion(value);

  return (
    countryRegionOptions.find((option) => option.value === normalizedValue)?.text || value || "-"
  );
}
