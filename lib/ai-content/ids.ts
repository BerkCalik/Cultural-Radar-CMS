const TURKISH_CHARACTER_MAP: Record<string, string> = {
  ç: "c",
  Ç: "c",
  ğ: "g",
  Ğ: "g",
  ı: "i",
  I: "i",
  İ: "i",
  ö: "o",
  Ö: "o",
  ş: "s",
  Ş: "s",
  ü: "u",
  Ü: "u",
};

export function slugify(value: string): string {
  const normalized = value
    .split("")
    .map((character) => TURKISH_CHARACTER_MAP[character] ?? character)
    .join("")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized || "content";
}

export function buildBasePathId(countryId: string, topicTitle: string): string {
  return `${slugify(countryId)}-${slugify(topicTitle)}`;
}

export function buildLessonId(pathId: string, order: number): string {
  return `${pathId}-lesson-${String(order).padStart(2, "0")}`;
}

export function buildQuizId(lessonId: string): string {
  return `${lessonId}-quiz`;
}

export function buildQuestionId(quizId: string, order: number): string {
  return `${quizId}-question-${String(order).padStart(2, "0")}`;
}
