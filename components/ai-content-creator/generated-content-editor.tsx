"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { saveAiContentAction } from "@/app/ai-content-creator/actions";
import { LessonEditor } from "@/components/ai-content-creator/lesson-editor";
import { PathEditor } from "@/components/ai-content-creator/path-editor";
import { ActionMessage } from "@/components/forms/action-message";
import { ReadonlyField } from "@/components/forms/readonly-field";
import { Button } from "@/components/ui/button";
import {
  generatedAiContentSchema,
  type GeneratedAiContentFormValues,
} from "@/lib/ai-content/schema";
import type { GeneratedAiContent } from "@/types/ai-content";

interface GeneratedContentEditorProps {
  content: GeneratedAiContent;
}

export function GeneratedContentEditor({ content }: GeneratedContentEditorProps) {
  const [actionState, setActionState] = useState<{ ok: boolean; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    control,
    formState: { errors },
    handleSubmit,
    register,
    setValue,
  } = useForm<GeneratedAiContentFormValues>({
    resolver: zodResolver(generatedAiContentSchema),
    defaultValues: content,
  });
  const lessons = useWatch({ control, name: "lessons" });

  async function onSubmit(values: GeneratedAiContentFormValues) {
    setIsSubmitting(true);
    setActionState(null);

    try {
      const result = await saveAiContentAction(values);
      setActionState({ ok: result.ok, message: result.message });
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
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="flex flex-col gap-3 rounded-md border p-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-semibold">Üretilen içerik</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Metinleri kontrol edin, gerekirse düzenleyin ve Firestore&apos;a kaydedin.
          </p>
        </div>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" />
          ) : (
            <Check data-icon="inline-start" aria-hidden="true" />
          )}
          Firestore&apos;a Kaydet
        </Button>
      </div>

      {actionState ? <ActionMessage ok={actionState.ok} message={actionState.message} /> : null}

      <div className="grid gap-3 md:grid-cols-4">
        <ReadonlyField label="Ülke" value={content.countryName} />
        <ReadonlyField label="Country ID" value={content.countryId} />
        <ReadonlyField label="Ders sayısı" value={String(content.lessonCount)} />
        <ReadonlyField label="Ders başına soru" value={String(content.questionsPerLesson)} />
      </div>

      <PathEditor errors={errors} register={register} />

      <div className="grid gap-4">
        {lessons.map((lesson, lessonIndex) => (
          <LessonEditor
            key={lessonIndex}
            lessonIndex={lessonIndex}
            errors={errors}
            register={register}
            setValue={setValue}
            watchedCorrectOptionIds={lesson.questions.map((question) => question.correctOptionId)}
          />
        ))}
      </div>
    </form>
  );
}
