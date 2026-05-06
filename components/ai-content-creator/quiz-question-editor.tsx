"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { FormField } from "@/components/forms/form-field";
import { SelectField } from "@/components/forms/select-field";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { GeneratedAiContentFormValues } from "@/lib/ai-content/schema";

interface QuizQuestionEditorProps {
  lessonIndex: number;
  questionIndex: number;
  correctOptionId: string;
  errors: FieldErrors<GeneratedAiContentFormValues>;
  register: UseFormRegister<GeneratedAiContentFormValues>;
  setValue: (name: `lessons.${number}.questions.${number}.correctOptionId`, value: string) => void;
}

export function QuizQuestionEditor({
  lessonIndex,
  questionIndex,
  correctOptionId,
  errors,
  register,
  setValue,
}: QuizQuestionEditorProps) {
  const questionErrors = errors.lessons?.[lessonIndex]?.questions?.[questionIndex];
  const questionPath = `lessons.${lessonIndex}.questions.${questionIndex}` as const;

  return (
    <FieldGroup className="rounded-md border p-3">
      <div className="grid gap-4 md:grid-cols-3">
        <FormField
          id={`${questionPath}.order`}
          label="Soru sırası"
          error={questionErrors?.order?.message}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              min={1}
              {...register(`${questionPath}.order`, { valueAsNumber: true })}
            />
          )}
        </FormField>

        <SelectField
          id={`${questionPath}.correctOptionId`}
          label="Doğru seçenek"
          value={correctOptionId}
          onValueChange={(value) => setValue(`${questionPath}.correctOptionId`, value)}
          options={[
            { value: "opt1", text: "opt1" },
            { value: "opt2", text: "opt2" },
            { value: "opt3", text: "opt3" },
            { value: "opt4", text: "opt4" },
          ]}
          error={questionErrors?.correctOptionId?.message}
        />

        <FormField id={`${questionPath}.type`} label="Tip">
          {(fieldProps) => (
            <Input
              {...fieldProps}
              value="multiple_choice"
              readOnly
              className="read-only:bg-muted/50"
            />
          )}
        </FormField>
      </div>

      {[0, 1].map((localizationIndex) => {
        const localizationPath = `${questionPath}.localizations.${localizationIndex}` as const;
        const localizationErrors = questionErrors?.localizations?.[localizationIndex];
        const language = localizationIndex === 0 ? "TR" : "EN";

        return (
          <div key={localizationIndex} className="bg-muted/30 mt-4 grid gap-3 rounded-md p-3">
            <FormField
              id={`${localizationPath}.question`}
              label={`Soru (${language})`}
              error={localizationErrors?.question?.message}
            >
              {(fieldProps) => (
                <Textarea {...fieldProps} rows={2} {...register(`${localizationPath}.question`)} />
              )}
            </FormField>
            <FormField
              id={`${localizationPath}.explanation`}
              label={`Açıklama (${language})`}
              error={localizationErrors?.explanation?.message}
            >
              {(fieldProps) => (
                <Textarea
                  {...fieldProps}
                  rows={2}
                  {...register(`${localizationPath}.explanation`)}
                />
              )}
            </FormField>
            <div className="grid gap-3 md:grid-cols-4">
              {(["opt1", "opt2", "opt3", "opt4"] as const).map((optionId) => (
                <FormField
                  key={optionId}
                  id={`${localizationPath}.options.${optionId}`}
                  label={optionId}
                  error={localizationErrors?.options?.[optionId]?.message}
                >
                  {(fieldProps) => (
                    <Input
                      {...fieldProps}
                      {...register(`${localizationPath}.options.${optionId}`)}
                    />
                  )}
                </FormField>
              ))}
            </div>
          </div>
        );
      })}
    </FieldGroup>
  );
}
