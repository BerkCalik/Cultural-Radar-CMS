"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { FormField } from "@/components/forms/form-field";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { GeneratedAiContentFormValues } from "@/lib/ai-content/schema";

interface PathEditorProps {
  errors: FieldErrors<GeneratedAiContentFormValues>;
  register: UseFormRegister<GeneratedAiContentFormValues>;
}

export function PathEditor({ errors, register }: PathEditorProps) {
  return (
    <FieldGroup className="rounded-md border p-4">
      <h2 className="font-semibold">Path içerikleri</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((index) => (
          <div key={index} className="grid gap-3">
            <FormField
              id={`path-title-${index}`}
              label={`Başlık (${index === 0 ? "TR" : "EN"})`}
              error={errors.pathLocalizations?.[index]?.title?.message}
            >
              {(fieldProps) => (
                <Input {...fieldProps} {...register(`pathLocalizations.${index}.title`)} />
              )}
            </FormField>
            <FormField
              id={`path-description-${index}`}
              label={`Açıklama (${index === 0 ? "TR" : "EN"})`}
              error={errors.pathLocalizations?.[index]?.description?.message}
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  rows={3}
                  {...register(`pathLocalizations.${index}.description`)}
                />
              )}
            </FormField>
          </div>
        ))}
      </div>
    </FieldGroup>
  );
}
