import type { AiContentGenerationInput } from "@/types/ai-content";
import type { aiContentOutlineSchema } from "@/lib/ai-content/schema";
import type { z } from "zod";

type AiContentOutline = z.infer<typeof aiContentOutlineSchema>;

export function buildOutlinePrompt(input: AiContentGenerationInput): string {
  return [
    "You generate micro-learning content for a culture learning mobile app.",
    "Return Turkish and English content.",
    "Create exactly one learning path and the requested number of lesson outlines.",
    "Do not create Firestore document IDs.",
    `Country: ${input.countryName} (${input.countryId})`,
    `Topic/path title requested by editor: ${input.topicTitle}`,
    `Lesson count: ${input.lessonCount}`,
    "The content should be practical, culturally specific, respectful, and suitable for short mobile lessons.",
  ].join("\n");
}

export function buildLessonDetailPrompt(
  input: AiContentGenerationInput,
  outline: AiContentOutline,
): string {
  return [
    "Expand the approved micro-learning outline into full lesson and quiz content.",
    "Return Turkish and English content.",
    "Each lesson must include body, 1 or 2 tips, exactly 1 didYouKnow item, exactly 1 commonMistake item.",
    "Each lesson must include exactly one quiz with the requested question count.",
    "Every quiz question must be multiple_choice with opt1, opt2, opt3, opt4 and one correctOptionId.",
    "Do not create Firestore document IDs.",
    `Country: ${input.countryName} (${input.countryId})`,
    `Topic/path title requested by editor: ${input.topicTitle}`,
    `Questions per lesson: ${input.questionsPerLesson}`,
    `Outline JSON: ${JSON.stringify(outline)}`,
  ].join("\n");
}
