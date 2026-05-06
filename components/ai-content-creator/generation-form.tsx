"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles } from "lucide-react";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/forms/form-field";
import { SelectField } from "@/components/forms/select-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  aiContentGenerationSchema,
  type AiContentGenerationFormValues,
} from "@/lib/ai-content/schema";
import type { Country } from "@/types/country";

interface GenerationFormProps {
  countries: Country[];
  disabled: boolean;
  onSubmit: (values: AiContentGenerationFormValues) => void;
}

function getCountryName(country: Country) {
  return (
    country.localizations.find((localization) => localization.lang === "tr")?.name ||
    country.localizations[0]?.name ||
    country.countryCode ||
    country.id
  );
}

export function GenerationForm({ countries, disabled, onSubmit }: GenerationFormProps) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    setValue,
    watch,
  } = useForm<AiContentGenerationFormValues>({
    resolver: zodResolver(aiContentGenerationSchema),
    defaultValues: {
      countryId: "",
      countryName: "",
      topicTitle: "",
      lessonCount: 3,
      questionsPerLesson: 2,
    },
  });
  const selectedCountryId = watch("countryId");

  return (
    <form className="rounded-md border p-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-semibold">Üretim ayarları</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Ülke, konu ve içerik hacmini belirleyin.
          </p>
        </div>
        <Button type="submit" disabled={disabled || countries.length === 0}>
          <Sparkles data-icon="inline-start" aria-hidden="true" />
          AI İçerik Oluştur
        </Button>
      </div>

      <FieldGroup className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SelectField
          id="countryId"
          label="Ülke"
          value={selectedCountryId}
          onValueChange={(countryId) => {
            const country = countries.find((item) => item.id === countryId);
            setValue("countryId", countryId, { shouldDirty: true, shouldValidate: true });
            setValue("countryName", country ? getCountryName(country) : "", {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
          options={countries.map((country) => ({
            value: country.id,
            text: getCountryName(country),
          }))}
          error={errors.countryId?.message}
        />

        <FormField id="topicTitle" label="Konu başlığı" error={errors.topicTitle?.message}>
          {(fieldProps) => <Input {...fieldProps} {...register("topicTitle")} />}
        </FormField>

        <FormField id="lessonCount" label="Ders sayısı" error={errors.lessonCount?.message}>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              min={1}
              max={10}
              {...register("lessonCount", { valueAsNumber: true })}
            />
          )}
        </FormField>

        <FormField
          id="questionsPerLesson"
          label="Ders başına soru"
          error={errors.questionsPerLesson?.message}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              min={1}
              max={10}
              {...register("questionsPerLesson", { valueAsNumber: true })}
            />
          )}
        </FormField>
      </FieldGroup>
    </form>
  );
}
