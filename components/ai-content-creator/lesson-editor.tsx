"use client";

import type { FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { QuizQuestionEditor } from "@/components/ai-content-creator/quiz-question-editor";
import { FormField } from "@/components/forms/form-field";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import type { GeneratedAiContentFormValues } from "@/lib/ai-content/schema";

interface LessonEditorProps {
  lessonIndex: number;
  errors: FieldErrors<GeneratedAiContentFormValues>;
  register: UseFormRegister<GeneratedAiContentFormValues>;
  setValue: UseFormSetValue<GeneratedAiContentFormValues>;
  watchedCorrectOptionIds: string[];
}

export function LessonEditor({
  lessonIndex,
  errors,
  register,
  setValue,
  watchedCorrectOptionIds,
}: LessonEditorProps) {
  const lessonErrors = errors.lessons?.[lessonIndex];
  const lessonPath = `lessons.${lessonIndex}` as const;

  return (
    <FieldGroup className="rounded-md border p-4">
      <h3 className="font-semibold">Ders {lessonIndex + 1}</h3>
      <div className="grid gap-4 md:grid-cols-3">
        <FormField id={`${lessonPath}.order`} label="Sıra" error={lessonErrors?.order?.message}>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              min={1}
              {...register(`${lessonPath}.order`, { valueAsNumber: true })}
            />
          )}
        </FormField>
        <FormField id={`${lessonPath}.xpReward`} label="XP" error={lessonErrors?.xpReward?.message}>
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              min={1}
              {...register(`${lessonPath}.xpReward`, { valueAsNumber: true })}
            />
          )}
        </FormField>
        <FormField
          id={`${lessonPath}.estimatedMinutes`}
          label="Tahmini dakika"
          error={lessonErrors?.estimatedMinutes?.message}
        >
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              min={1}
              {...register(`${lessonPath}.estimatedMinutes`, { valueAsNumber: true })}
            />
          )}
        </FormField>
      </div>

      {[0, 1].map((localizationIndex) => {
        const localizationPath = `${lessonPath}.localizations.${localizationIndex}` as const;
        const localizationErrors = lessonErrors?.localizations?.[localizationIndex];
        const language = localizationIndex === 0 ? "TR" : "EN";

        return (
          <div key={localizationIndex} className="bg-muted/30 grid gap-3 rounded-md p-3">
            <h4 className="text-sm font-semibold">Ders localization ({language})</h4>
            <FormField
              id={`${localizationPath}.title`}
              label="Başlık"
              error={localizationErrors?.title?.message}
            >
              {(fieldProps) => <Input {...fieldProps} {...register(`${localizationPath}.title`)} />}
            </FormField>
            <FormField
              id={`${localizationPath}.body`}
              label="İçerik"
              error={localizationErrors?.body?.message}
            >
              {(fieldProps) => (
                <Textarea {...fieldProps} rows={5} {...register(`${localizationPath}.body`)} />
              )}
            </FormField>
            <div className="grid gap-3 md:grid-cols-2">
              <FormField
                id={`${localizationPath}.tips.0`}
                label="Tip 1"
                error={localizationErrors?.tips?.[0]?.message}
              >
                {(fieldProps) => (
                  <Input {...fieldProps} {...register(`${localizationPath}.tips.0`)} />
                )}
              </FormField>
              <FormField
                id={`${localizationPath}.tips.1`}
                label="Tip 2"
                error={localizationErrors?.tips?.[1]?.message}
              >
                {(fieldProps) => (
                  <Input {...fieldProps} {...register(`${localizationPath}.tips.1`)} />
                )}
              </FormField>
              <FormField
                id={`${localizationPath}.didYouKnow.0`}
                label="Did you know"
                error={localizationErrors?.didYouKnow?.[0]?.message}
              >
                {(fieldProps) => (
                  <Input {...fieldProps} {...register(`${localizationPath}.didYouKnow.0`)} />
                )}
              </FormField>
              <FormField
                id={`${localizationPath}.commonMistake.0`}
                label="Common mistake"
                error={localizationErrors?.commonMistake?.[0]?.message}
              >
                {(fieldProps) => (
                  <Input {...fieldProps} {...register(`${localizationPath}.commonMistake.0`)} />
                )}
              </FormField>
            </div>
          </div>
        );
      })}

      <Separator />

      <div className="grid gap-3">
        <h4 className="text-sm font-semibold">Quiz soruları</h4>
        {watchedCorrectOptionIds.map((correctOptionId, questionIndex) => (
          <QuizQuestionEditor
            key={questionIndex}
            lessonIndex={lessonIndex}
            questionIndex={questionIndex}
            correctOptionId={correctOptionId}
            errors={errors}
            register={register}
            setValue={(name, value) => {
              setValue(name, value as "opt1" | "opt2" | "opt3" | "opt4", {
                shouldDirty: true,
                shouldValidate: true,
              });
            }}
          />
        ))}
      </div>
    </FieldGroup>
  );
}
