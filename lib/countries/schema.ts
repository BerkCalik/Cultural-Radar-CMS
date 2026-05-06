import { z } from "zod";
import { countryRegionOptions } from "@/lib/countries/regions";

const countryRegionValues = countryRegionOptions.map((option) => option.value) as [
  string,
  ...string[],
];

export const countryLocalizationSchema = z.object({
  lang: z
    .string()
    .trim()
    .min(2, "Dil kodu en az 2 karakter olmalı.")
    .max(12, "Dil kodu en fazla 12 karakter olmalı.")
    .regex(/^[a-z]{2}(-[A-Z]{2})?$/, "Dil kodu tr veya en-US formatında olmalı."),
  name: z.string().trim().min(1, "Ülke adı zorunlu."),
  description: z.string().trim().min(1, "Açıklama zorunlu."),
});

export const countryFormSchema = z
  .object({
    countryId: z
      .string()
      .trim()
      .min(2, "Ülke ID en az 2 karakter olmalı.")
      .max(64, "Ülke ID en fazla 64 karakter olmalı.")
      .regex(/^[a-z0-9-]+$/, "Ülke ID sadece küçük harf, sayı ve tire içerebilir."),
    countryCode: z
      .string()
      .trim()
      .min(2, "Ülke kodu en az 2 karakter olmalı.")
      .max(8, "Ülke kodu en fazla 8 karakter olmalı.")
      .transform((value) => value.toUpperCase()),
    region: z.enum(countryRegionValues, "Geçerli bir bölge seçin."),
    order: z.number().int("Sıra tam sayı olmalı.").min(0, "Sıra 0 veya daha büyük olmalı."),
    accentColor: z
      .string()
      .trim()
      .regex(/^#[0-9A-Fa-f]{6}$/, "Renk #RRGGBB formatında olmalı."),
    imageUrl: z.string().trim().url("Geçerli bir görsel URL'i girin."),
    isPublished: z.boolean(),
    localizations: z.array(countryLocalizationSchema).min(1, "En az bir localization gerekli."),
  })
  .superRefine((value, context) => {
    const languages = new Set<string>();

    value.localizations.forEach((localization, index) => {
      if (languages.has(localization.lang)) {
        context.addIssue({
          code: "custom",
          message: "Aynı dil kodu birden fazla kez kullanılamaz.",
          path: ["localizations", index, "lang"],
        });
      }

      languages.add(localization.lang);
    });
  });

export type CountryFormValues = z.infer<typeof countryFormSchema>;
