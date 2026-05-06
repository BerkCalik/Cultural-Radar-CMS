"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import {
  createCountryAction,
  type CountryActionState,
  updateCountryAction,
} from "@/app/countries/actions";
import { ActionMessage } from "@/components/forms/action-message";
import { CheckboxField } from "@/components/forms/checkbox-field";
import { FormField } from "@/components/forms/form-field";
import { ReadonlyField } from "@/components/forms/readonly-field";
import { SelectField } from "@/components/forms/select-field";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { countryRegionOptions, normalizeCountryRegion } from "@/lib/countries/regions";
import { countryFormSchema, type CountryFormValues } from "@/lib/countries/schema";
import type { Country } from "@/types/country";

interface CountryFormProps {
  country: Country | null;
  onSaved: () => void;
  showHeader?: boolean;
}

const emptyCountryValues: CountryFormValues = {
  countryId: "",
  countryCode: "",
  region: "",
  order: 0,
  accentColor: "#111827",
  imageUrl: "",
  isPublished: false,
  localizations: [
    {
      lang: "tr",
      name: "",
      description: "",
    },
  ],
};

function toFormValues(country: Country | null): CountryFormValues {
  if (!country) {
    return emptyCountryValues;
  }

  return {
    countryId: country.id,
    countryCode: country.countryCode,
    region: normalizeCountryRegion(country.region),
    order: country.order,
    accentColor: country.accentColor || "#111827",
    imageUrl: country.imageUrl,
    isPublished: country.isPublished,
    localizations:
      country.localizations.length > 0 ? country.localizations : emptyCountryValues.localizations,
  };
}

export function CountryForm({ country, onSaved, showHeader = true }: CountryFormProps) {
  const router = useRouter();
  const [actionState, setActionState] = useState<CountryActionState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const mode = country ? "edit" : "create";
  const defaultValues = useMemo(() => toFormValues(country), [country]);

  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm<CountryFormValues>({
    resolver: zodResolver(countryFormSchema),
    defaultValues,
  });

  const { append, fields } = useFieldArray({
    control,
    name: "localizations",
  });

  const accentColor = useWatch({
    control,
    name: "accentColor",
  });
  const region = useWatch({
    control,
    name: "region",
  });

  async function onSubmit(values: CountryFormValues) {
    setIsSubmitting(true);
    setActionState(null);

    try {
      const result =
        mode === "edit" && country
          ? await updateCountryAction(country.id, values)
          : await createCountryAction(values);

      setActionState(result);

      if (result.ok) {
        router.refresh();

        if (mode === "create") {
          reset(emptyCountryValues);
        }

        onSaved();
      }
    } catch (error) {
      setActionState({
        ok: false,
        message: error instanceof Error ? error.message : "Beklenmeyen bir hata oluştu.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        {showHeader ? (
          <div>
            <h2 className="font-semibold">{mode === "edit" ? "Ülkeyi düzenle" : "Yeni ülke"}</h2>
            <p className="text-muted-foreground mt-1 text-sm">Ana bilgiler ve çeviri içerikleri.</p>
          </div>
        ) : (
          <div />
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" />
          ) : (
            <Check data-icon="inline-start" aria-hidden="true" />
          )}
          Kaydet
        </Button>
      </div>

      {actionState ? <ActionMessage ok={actionState.ok} message={actionState.message} /> : null}

      {mode === "edit" ? (
        <div className="grid gap-3 md:grid-cols-4">
          <ReadonlyField label="Country ID" value={country?.id} />
          <ReadonlyField label="Country code" value={country?.countryCode} />
          <ReadonlyField label="Created at" value={country?.createdAt} />
          <ReadonlyField label="Updated at" value={country?.updatedAt} />
        </div>
      ) : null}

      <FieldGroup className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FormField id="countryId" label="Country ID" error={errors.countryId?.message}>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              readOnly={mode === "edit"}
              className="read-only:bg-muted/50"
              {...register("countryId")}
            />
          )}
        </FormField>

        <FormField id="countryCode" label="Country code" error={errors.countryCode?.message}>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              readOnly={mode === "edit"}
              className="read-only:bg-muted/50 uppercase"
              {...register("countryCode")}
            />
          )}
        </FormField>

        <SelectField
          id="region"
          label="Bölge"
          value={region}
          onValueChange={(nextRegion) => {
            setValue("region", nextRegion, {
              shouldDirty: true,
              shouldValidate: true,
            });
          }}
          options={countryRegionOptions}
          error={errors.region?.message}
        />

        <FormField id="order" label="Sıra" error={errors.order?.message}>
          {(fieldProps) => (
            <Input {...fieldProps} type="number" {...register("order", { valueAsNumber: true })} />
          )}
        </FormField>

        <FormField id="accentColor" label="Vurgu rengi" error={errors.accentColor?.message}>
          {(fieldProps) => (
            <div className="flex gap-2">
              <Input
                aria-label="Vurgu rengi seç"
                type="color"
                value={accentColor || "#111827"}
                onChange={(event) => {
                  setValue("accentColor", event.target.value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }}
                className="w-12 p-1"
              />
              <Input {...fieldProps} className="min-w-0 flex-1" {...register("accentColor")} />
            </div>
          )}
        </FormField>

        <FormField
          id="imageUrl"
          label="Görsel URL"
          error={errors.imageUrl?.message}
          className="md:col-span-2"
        >
          {(fieldProps) => <Input {...fieldProps} {...register("imageUrl")} />}
        </FormField>

        <Controller
          control={control}
          name="isPublished"
          render={({ field }) => (
            <CheckboxField
              id="isPublished"
              label="Yayında"
              checked={field.value}
              onCheckedChange={field.onChange}
              error={errors.isPublished?.message}
            />
          )}
        />
      </FieldGroup>

      <FieldGroup>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold">Localizations</h3>
          <Button
            type="button"
            variant="outline"
            onClick={() => append({ lang: "", name: "", description: "" })}
          >
            <Plus data-icon="inline-start" aria-hidden="true" />
            Dil ekle
          </Button>
        </div>

        <div className="grid gap-3">
          {fields.map((field, index) => {
            const langId = `localization-${index}-lang`;
            const nameId = `localization-${index}-name`;
            const descriptionId = `localization-${index}-description`;

            return (
              <div key={field.id} className="grid gap-3 rounded-md border p-3 md:grid-cols-5">
                <FormField
                  id={langId}
                  label="Dil"
                  error={errors.localizations?.[index]?.lang?.message}
                >
                  {(fieldProps) => (
                    <Input {...fieldProps} {...register(`localizations.${index}.lang`)} />
                  )}
                </FormField>

                <div className="md:col-span-2">
                  <FormField
                    id={nameId}
                    label="Ad"
                    error={errors.localizations?.[index]?.name?.message}
                  >
                    {(fieldProps) => (
                      <Input {...fieldProps} {...register(`localizations.${index}.name`)} />
                    )}
                  </FormField>
                </div>

                <div className="md:col-span-2">
                  <FormField
                    id={descriptionId}
                    label="Açıklama"
                    error={errors.localizations?.[index]?.description?.message}
                  >
                    {(fieldProps) => (
                      <Textarea
                        {...fieldProps}
                        rows={2}
                        {...register(`localizations.${index}.description`)}
                      />
                    )}
                  </FormField>
                </div>
              </div>
            );
          })}
        </div>

        <FieldError errors={[{ message: errors.localizations?.root?.message }]} />
      </FieldGroup>
    </form>
  );
}
