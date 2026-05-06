import { FieldValue } from "firebase-admin/firestore";
import { buildBasePathId, buildLessonId, buildQuestionId, buildQuizId } from "@/lib/ai-content/ids";
import { getAdminFirestore } from "@/lib/firebase/admin";
import type { GeneratedAiContent } from "@/types/ai-content";

async function pathExists(pathId: string): Promise<boolean> {
  const db = getAdminFirestore();
  const snapshot = await db.collection("paths").doc(pathId).get();

  return snapshot.exists;
}

export async function createAvailablePathId(
  countryId: string,
  topicTitle: string,
): Promise<string> {
  const basePathId = buildBasePathId(countryId, topicTitle);

  if (!(await pathExists(basePathId))) {
    return basePathId;
  }

  for (let index = 2; index <= 100; index += 1) {
    const candidate = `${basePathId}-${index}`;

    if (!(await pathExists(candidate))) {
      return candidate;
    }
  }

  throw new Error("Bu konu için uygun path ID üretilemedi.");
}

export async function getNextPathOrder(countryId: string): Promise<number> {
  const db = getAdminFirestore();
  const snapshot = await db.collection("paths").where("countryId", "==", countryId).get();
  const maxOrder = snapshot.docs.reduce((max, doc) => {
    const order = doc.data().order;
    return typeof order === "number" && order > max ? order : max;
  }, 0);

  return maxOrder + 1;
}

export async function saveGeneratedAiContent(input: GeneratedAiContent): Promise<string> {
  const db = getAdminFirestore();
  const pathId = await createAvailablePathId(input.countryId, input.topicTitle);
  const pathOrder = await getNextPathOrder(input.countryId);
  const batch = db.batch();
  const now = FieldValue.serverTimestamp();
  const pathRef = db.collection("paths").doc(pathId);

  batch.set(pathRef, {
    countryId: input.countryId,
    totalLessons: input.lessons.length,
    order: pathOrder,
    isPublished: true,
    createdAt: now,
    updatedAt: now,
  });

  input.pathLocalizations.forEach((localization) => {
    batch.set(pathRef.collection("localizations").doc(localization.lang), {
      title: localization.title,
      description: localization.description,
    });
  });

  input.lessons.forEach((lesson) => {
    const lessonId = buildLessonId(pathId, lesson.order);
    const quizId = buildQuizId(lessonId);
    const lessonRef = db.collection("lessons").doc(lessonId);
    const quizRef = db.collection("quizzes").doc(quizId);

    batch.set(lessonRef, {
      pathId,
      order: lesson.order,
      xpReward: lesson.xpReward,
      estimatedMinutes: lesson.estimatedMinutes,
    });

    lesson.localizations.forEach((localization) => {
      batch.set(lessonRef.collection("localizations").doc(localization.lang), {
        title: localization.title,
        body: localization.body,
        tips: localization.tips,
        didYouKnow: localization.didYouKnow,
        commonMistake: localization.commonMistake,
      });
    });

    batch.set(quizRef, {
      lessonId,
    });

    lesson.questions.forEach((question) => {
      const questionId = buildQuestionId(quizId, question.order);
      const questionRef = quizRef.collection("questions").doc(questionId);

      batch.set(questionRef, {
        order: question.order,
        type: "multiple_choice",
        correctOptionId: question.correctOptionId,
      });

      question.localizations.forEach((localization) => {
        batch.set(questionRef.collection("localizations").doc(localization.lang), {
          question: localization.question,
          explanation: localization.explanation,
          options: localization.options,
        });
      });
    });
  });

  await batch.commit();

  return pathId;
}
