import { z } from "zod";

export const languageSchema = z.enum(["tr", "en"]);
export const optionIdSchema = z.enum(["opt1", "opt2", "opt3", "opt4"]);

export const aiContentGenerationSchema = z.object({
  countryId: z.string().trim().min(1, "Ülke seçimi zorunlu."),
  countryName: z.string().trim().min(1, "Ülke adı bulunamadı."),
  topicTitle: z
    .string()
    .trim()
    .min(3, "Konu başlığı en az 3 karakter olmalı.")
    .max(120, "Konu başlığı en fazla 120 karakter olmalı."),
  lessonCount: z.number().int("Ders sayısı tam sayı olmalı.").min(1).max(10),
  questionsPerLesson: z.number().int("Soru sayısı tam sayı olmalı.").min(1).max(10),
});

export const pathLocalizationSchema = z.object({
  lang: languageSchema,
  title: z.string().trim().min(1, "Path başlığı zorunlu."),
  description: z.string().trim().min(1, "Path açıklaması zorunlu."),
});

const oneOrTwoStringArraySchema = z
  .array(z.string().trim().min(1, "Metin boş olamaz."))
  .min(1, "En az 1 metin gerekli.")
  .max(2, "En fazla 2 metin olabilir.");

const exactlyOneStringArraySchema = z
  .array(z.string().trim().min(1, "Metin boş olamaz."))
  .length(1, "Tam 1 metin gerekli.");

export const lessonLocalizationSchema = z.object({
  lang: languageSchema,
  title: z.string().trim().min(1, "Ders başlığı zorunlu."),
  body: z.string().trim().min(1, "Ders içeriği zorunlu."),
  tips: oneOrTwoStringArraySchema,
  didYouKnow: exactlyOneStringArraySchema,
  commonMistake: exactlyOneStringArraySchema,
});

export const questionLocalizationSchema = z.object({
  lang: languageSchema,
  question: z.string().trim().min(1, "Soru metni zorunlu."),
  explanation: z.string().trim().min(1, "Açıklama zorunlu."),
  options: z.object({
    opt1: z.string().trim().min(1, "Seçenek zorunlu."),
    opt2: z.string().trim().min(1, "Seçenek zorunlu."),
    opt3: z.string().trim().min(1, "Seçenek zorunlu."),
    opt4: z.string().trim().min(1, "Seçenek zorunlu."),
  }),
});

const quizQuestionOpenAiSchema = z.object({
  order: z.number().int("Soru sırası tam sayı olmalı.").min(1),
  type: z.literal("multiple_choice"),
  correctOptionId: optionIdSchema,
  localizations: z.array(questionLocalizationSchema).length(2),
});

function createAiContentLessonOpenAiSchema(questionsPerLesson: number) {
  return z.object({
    order: z.number().int("Ders sırası tam sayı olmalı.").min(1),
    xpReward: z.number().int("XP tam sayı olmalı.").min(1).max(1000),
    estimatedMinutes: z.number().int("Süre tam sayı olmalı.").min(1).max(120),
    localizations: z.array(lessonLocalizationSchema).length(2),
    questions: z.array(quizQuestionOpenAiSchema).length(questionsPerLesson),
  });
}

export const quizQuestionSchema = z.object({
  questionId: z.string().optional(),
  order: z.number().int("Soru sırası tam sayı olmalı.").min(1),
  type: z.literal("multiple_choice"),
  correctOptionId: optionIdSchema,
  localizations: z.array(questionLocalizationSchema),
});

export const aiContentLessonSchema = z.object({
  lessonId: z.string().optional(),
  quizId: z.string().optional(),
  order: z.number().int("Ders sırası tam sayı olmalı.").min(1),
  xpReward: z.number().int("XP tam sayı olmalı.").min(1).max(1000),
  estimatedMinutes: z.number().int("Süre tam sayı olmalı.").min(1).max(120),
  localizations: z.array(lessonLocalizationSchema),
  questions: z.array(quizQuestionSchema),
});

function requireLanguages(
  localizations: Array<{ lang: "tr" | "en" }>,
  context: z.RefinementCtx,
  path: Array<string | number>,
) {
  const languages = new Set(localizations.map((localization) => localization.lang));

  if (!languages.has("tr")) {
    context.addIssue({ code: "custom", message: "Türkçe localization zorunlu.", path });
  }

  if (!languages.has("en")) {
    context.addIssue({ code: "custom", message: "İngilizce localization zorunlu.", path });
  }
}

export const generatedAiContentSchema = z
  .object({
    countryId: z.string().trim().min(1),
    countryName: z.string().trim().min(1),
    topicTitle: z.string().trim().min(3).max(120),
    lessonCount: z.number().int().min(1).max(10),
    questionsPerLesson: z.number().int().min(1).max(10),
    pathId: z.string().optional(),
    pathLocalizations: z.array(pathLocalizationSchema).length(2),
    lessons: z.array(aiContentLessonSchema).min(1).max(10),
  })
  .superRefine((value, context) => {
    requireLanguages(value.pathLocalizations, context, ["pathLocalizations"]);

    if (value.lessons.length !== value.lessonCount) {
      context.addIssue({
        code: "custom",
        message: "Ders sayısı üretim isteğiyle eşleşmiyor.",
        path: ["lessons"],
      });
    }

    value.lessons.forEach((lesson, lessonIndex) => {
      requireLanguages(lesson.localizations, context, ["lessons", lessonIndex, "localizations"]);

      if (lesson.questions.length !== value.questionsPerLesson) {
        context.addIssue({
          code: "custom",
          message: "Quiz soru sayısı üretim isteğiyle eşleşmiyor.",
          path: ["lessons", lessonIndex, "questions"],
        });
      }

      lesson.questions.forEach((question, questionIndex) => {
        requireLanguages(question.localizations, context, [
          "lessons",
          lessonIndex,
          "questions",
          questionIndex,
          "localizations",
        ]);
      });
    });
  });

export function createGeneratedAiContentOpenAiSchema(input: {
  lessonCount: number;
  questionsPerLesson: number;
}) {
  return z
    .object({
      topicTitle: z.string().trim().min(3).max(120),
      lessonCount: z.literal(input.lessonCount),
      questionsPerLesson: z.literal(input.questionsPerLesson),
      pathLocalizations: z.array(pathLocalizationSchema).length(2),
      lessons: z
        .array(createAiContentLessonOpenAiSchema(input.questionsPerLesson))
        .length(input.lessonCount),
    })
    .superRefine((value, context) => {
      requireLanguages(value.pathLocalizations, context, ["pathLocalizations"]);

      value.lessons.forEach((lesson, lessonIndex) => {
        requireLanguages(lesson.localizations, context, ["lessons", lessonIndex, "localizations"]);

        lesson.questions.forEach((question, questionIndex) => {
          requireLanguages(question.localizations, context, [
            "lessons",
            lessonIndex,
            "questions",
            questionIndex,
            "localizations",
          ]);
        });
      });
    });
}

export const aiContentOutlineSchema = z.object({
  topicTitle: z.string().trim().min(3).max(120),
  lessonCount: z.number().int().min(1).max(10),
  questionsPerLesson: z.number().int().min(1).max(10),
  pathLocalizations: z.array(pathLocalizationSchema).length(2),
  lessons: z.array(
    z.object({
      order: z.number().int().min(1),
      localizations: z.array(lessonLocalizationSchema),
    }),
  ),
});

export function createAiContentOutlineSchema(input: {
  lessonCount: number;
  questionsPerLesson: number;
}) {
  return aiContentOutlineSchema.extend({
    lessonCount: z.literal(input.lessonCount),
    questionsPerLesson: z.literal(input.questionsPerLesson),
    lessons: z
      .array(
        z.object({
          order: z.number().int().min(1),
          localizations: z.array(lessonLocalizationSchema),
        }),
      )
      .length(input.lessonCount),
  });
}

export type AiContentGenerationFormValues = z.infer<typeof aiContentGenerationSchema>;
export type GeneratedAiContentFormValues = z.infer<typeof generatedAiContentSchema>;
