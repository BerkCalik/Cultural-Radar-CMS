export type AiContentLanguage = "tr" | "en";

export type QuizOptionId = "opt1" | "opt2" | "opt3" | "opt4";

export interface AiContentActionState {
  ok: boolean;
  message: string;
}

export interface AiContentGenerationInput {
  countryId: string;
  countryName: string;
  topicTitle: string;
  lessonCount: number;
  questionsPerLesson: number;
}

export interface AiContentPathLocalization {
  lang: AiContentLanguage;
  title: string;
  description: string;
}

export interface AiContentLessonLocalization {
  lang: AiContentLanguage;
  title: string;
  body: string;
  tips: string[];
  didYouKnow: string[];
  commonMistake: string[];
}

export interface AiContentQuestionLocalization {
  lang: AiContentLanguage;
  question: string;
  explanation: string;
  options: Record<QuizOptionId, string>;
}

export interface AiContentQuizQuestion {
  questionId?: string;
  order: number;
  type: "multiple_choice";
  correctOptionId: QuizOptionId;
  localizations: AiContentQuestionLocalization[];
}

export interface AiContentLesson {
  lessonId?: string;
  quizId?: string;
  order: number;
  xpReward: number;
  estimatedMinutes: number;
  localizations: AiContentLessonLocalization[];
  questions: AiContentQuizQuestion[];
}

export interface GeneratedAiContent {
  countryId: string;
  countryName: string;
  topicTitle: string;
  lessonCount: number;
  questionsPerLesson: number;
  pathId?: string;
  pathLocalizations: AiContentPathLocalization[];
  lessons: AiContentLesson[];
}
