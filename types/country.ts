export interface CountryLocalization {
  lang: string;
  name: string;
  description: string;
}

export interface Country {
  id: string;
  countryCode: string;
  region: string;
  order: number;
  accentColor: string;
  imageUrl: string;
  isPublished: boolean;
  createdAt: string | null;
  updatedAt: string | null;
  localizations: CountryLocalization[];
}

export interface CountryMutationInput {
  countryId: string;
  countryCode: string;
  region: string;
  order: number;
  accentColor: string;
  imageUrl: string;
  isPublished: boolean;
  localizations: CountryLocalization[];
}
