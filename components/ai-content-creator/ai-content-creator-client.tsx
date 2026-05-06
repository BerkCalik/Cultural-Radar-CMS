"use client";

import { useEffect, useState, useTransition } from "react";
import { generateAiContentAction } from "@/app/ai-content-creator/actions";
import { GeneratedContentEditor } from "@/components/ai-content-creator/generated-content-editor";
import { GenerationForm } from "@/components/ai-content-creator/generation-form";
import { GenerationProgress } from "@/components/ai-content-creator/generation-progress";
import { ActionMessage } from "@/components/forms/action-message";
import type { AiContentGenerationFormValues } from "@/lib/ai-content/schema";
import type { Country } from "@/types/country";
import type { GeneratedAiContent } from "@/types/ai-content";

interface AiContentCreatorClientProps {
  countries: Country[];
}

export function AiContentCreatorClient({ countries }: AiContentCreatorClientProps) {
  const [isPending, startTransition] = useTransition();
  const [activeStep, setActiveStep] = useState(0);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [content, setContent] = useState<GeneratedAiContent | null>(null);

  useEffect(() => {
    if (!isPending) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveStep((currentStep) => Math.min(currentStep + 1, 3));
    }, 1800);

    return () => window.clearInterval(interval);
  }, [isPending]);

  function handleGenerate(values: AiContentGenerationFormValues) {
    setMessage(null);
    setContent(null);
    setActiveStep(0);

    startTransition(async () => {
      const result = await generateAiContentAction(values);
      setMessage({ ok: result.ok, text: result.message });

      if (result.content) {
        setContent(result.content);
      }
    });
  }

  return (
    <div className="space-y-5">
      <GenerationForm countries={countries} disabled={isPending} onSubmit={handleGenerate} />

      {isPending ? <GenerationProgress activeStep={activeStep} /> : null}

      {message ? <ActionMessage ok={message.ok} message={message.text} /> : null}

      {content ? <GeneratedContentEditor content={content} /> : null}
    </div>
  );
}
