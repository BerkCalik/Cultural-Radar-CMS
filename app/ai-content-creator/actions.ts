"use server";

import OpenAI from "openai";
import { revalidatePath } from "next/cache";
import { zodTextFormat } from "openai/helpers/zod";
import {
  aiContentGenerationSchema,
  createAiContentOutlineSchema,
  createGeneratedAiContentOpenAiSchema,
  generatedAiContentSchema,
  type AiContentGenerationFormValues,
  type GeneratedAiContentFormValues,
} from "@/lib/ai-content/schema";
import { buildLessonDetailPrompt, buildOutlinePrompt } from "@/lib/ai-content/prompt-builder";
import { getOpenAIConfig } from "@/lib/env";
import { saveGeneratedAiContent } from "@/lib/firebase/content-creator";
import type { AiContentActionState, GeneratedAiContent } from "@/types/ai-content";

interface GenerateAiContentResult extends AiContentActionState {
  content: GeneratedAiContent | null;
}

interface SaveAiContentResult extends AiContentActionState {
  pathId: string | null;
}

const AI_CONTENT_LOG_PREFIX = "[ai-content-creator]";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Beklenmeyen bir hata oluştu.";
}

function createAiContentRequestId() {
  return `ai-content-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function logAiContentEvent(requestId: string, event: string, payload?: unknown) {
  const logPayload = {
    requestId,
    event,
    timestamp: new Date().toISOString(),
    payload,
  };

  try {
    console.info(AI_CONTENT_LOG_PREFIX, JSON.stringify(logPayload, null, 2));
  } catch {
    console.info(AI_CONTENT_LOG_PREFIX, logPayload);
  }
}

function logAiContentError(requestId: string, event: string, error: unknown) {
  const errorPayload =
    error instanceof Error
      ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
        }
      : error;

  logAiContentEvent(requestId, event, errorPayload);
}

function summarizeGeneratedContent(content: GeneratedAiContent | null) {
  if (!content) {
    return null;
  }

  return {
    countryId: content.countryId,
    countryName: content.countryName,
    topicTitle: content.topicTitle,
    lessonCount: content.lessonCount,
    questionsPerLesson: content.questionsPerLesson,
    actualLessonCount: content.lessons.length,
    lessons: content.lessons.map((lesson) => ({
      order: lesson.order,
      actualQuestionCount: lesson.questions.length,
      questionOrders: lesson.questions.map((question) => question.order),
      localizationLanguages: lesson.localizations.map((localization) => localization.lang),
    })),
  };
}

function createOpenAIClient() {
  const config = getOpenAIConfig();

  return {
    client: new OpenAI({ apiKey: config.apiKey }),
    model: config.model,
  };
}

export async function generateAiContentAction(
  input: AiContentGenerationFormValues,
): Promise<GenerateAiContentResult> {
  const requestId = createAiContentRequestId();
  logAiContentEvent(requestId, "generation.request.received", input);

  const parsed = aiContentGenerationSchema.safeParse(input);

  if (!parsed.success) {
    logAiContentEvent(requestId, "generation.request.invalid", {
      issues: parsed.error.issues,
    });

    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Üretim formu geçersiz.",
      content: null,
    };
  }

  try {
    const { client, model } = createOpenAIClient();
    const outlinePrompt = buildOutlinePrompt(parsed.data);
    logAiContentEvent(requestId, "outline.request", {
      model,
      input: parsed.data,
      prompt: outlinePrompt,
    });

    const outlineResponse = await client.responses.parse({
      model,
      input: outlinePrompt,
      text: {
        format: zodTextFormat(createAiContentOutlineSchema(parsed.data), "ai_content_outline"),
      },
    });
    const outline = outlineResponse.output_parsed;
    logAiContentEvent(requestId, "outline.response.parsed", outline);

    if (!outline) {
      logAiContentEvent(requestId, "outline.response.empty");

      return {
        ok: false,
        message: "AI konu planı beklenen formatta dönmedi.",
        content: null,
      };
    }

    const detailPrompt = buildLessonDetailPrompt(parsed.data, outline);
    logAiContentEvent(requestId, "detail.request", {
      model,
      input: parsed.data,
      outline,
      prompt: detailPrompt,
    });

    const detailResponse = await client.responses.parse({
      model,
      input: detailPrompt,
      text: {
        format: zodTextFormat(
          createGeneratedAiContentOpenAiSchema(parsed.data),
          "generated_ai_content",
        ),
      },
    });
    const generated = detailResponse.output_parsed;
    logAiContentEvent(requestId, "detail.response.parsed", generated);

    if (!generated) {
      logAiContentEvent(requestId, "detail.response.empty");

      return {
        ok: false,
        message: "AI içerik çıktısı beklenen formatta dönmedi.",
        content: null,
      };
    }

    const generatedWithMeta = {
      ...generated,
      countryId: parsed.data.countryId,
      countryName: parsed.data.countryName,
      lessonCount: parsed.data.lessonCount,
      questionsPerLesson: parsed.data.questionsPerLesson,
    };

    const validated = generatedAiContentSchema.safeParse(generatedWithMeta);
    logAiContentEvent(
      requestId,
      "generation.validation.summary",
      summarizeGeneratedContent(generatedWithMeta),
    );

    if (!validated.success) {
      logAiContentEvent(requestId, "generation.validation.failed", {
        issues: validated.error.issues,
        contentSummary: summarizeGeneratedContent(generatedWithMeta),
      });

      return {
        ok: false,
        message: validated.error.issues[0]?.message ?? "AI çıktısı beklenen şemaya uymuyor.",
        content: null,
      };
    }

    logAiContentEvent(requestId, "generation.completed", summarizeGeneratedContent(validated.data));

    return {
      ok: true,
      message: "AI içerik oluşturuldu.",
      content: validated.data,
    };
  } catch (error) {
    logAiContentError(requestId, "generation.failed", error);

    return {
      ok: false,
      message: getErrorMessage(error),
      content: null,
    };
  }
}

export async function saveAiContentAction(
  input: GeneratedAiContentFormValues,
): Promise<SaveAiContentResult> {
  const parsed = generatedAiContentSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "İçerik formu geçersiz.",
      pathId: null,
    };
  }

  try {
    const pathId = await saveGeneratedAiContent(parsed.data);
    revalidatePath("/paths");
    revalidatePath("/lessons");
    revalidatePath("/quizzes");
    revalidatePath("/ai-content-creator");

    return {
      ok: true,
      message: `İçerik Firestore'a kaydedildi. Path ID: ${pathId}`,
      pathId,
    };
  } catch (error) {
    return {
      ok: false,
      message: getErrorMessage(error),
      pathId: null,
    };
  }
}
