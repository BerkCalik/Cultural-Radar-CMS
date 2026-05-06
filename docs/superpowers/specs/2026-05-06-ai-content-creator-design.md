# AI Content Creator — Design Spec

**Date:** 2026-05-06
**Status:** Approved
**Context:** Next.js 16 App Router CMS, Firebase Admin SDK, Firestore content schema from `AGENTS.md`

---

## Overview

`/ai-content-creator` is a CMS page for generating editable micro-learning content with OpenAI before saving it to Firestore.

The editor creates one `path` for a selected country. The user selects an existing country, enters a topic/path title, chooses a lesson count, chooses a quiz question count per lesson, and starts AI generation. The generated content is not saved automatically. It is rendered on the same page as an editable preview, then saved only after the user reviews and submits it.

The generated content must support Turkish and English localizations and must match the existing Firestore schema without adding new fields.

---

## User Flow

1. User opens `/ai-content-creator`.
2. Page loads countries from Firestore using the existing Firebase Admin service pattern.
3. User fills:
   - Country dropdown
   - Topic/path title
   - Lesson count: 1-10
   - Quiz questions per lesson: 1-10
4. User clicks `AI İçerik Oluştur`.
5. UI shows explicit loading progress text instead of a silent spinner.
6. Server generates the content through a two-stage OpenAI flow.
7. UI displays the generated path, lessons, and quizzes in editable form sections.
8. User edits text and allowed numeric training fields.
9. User clicks `Firestore'a Kaydet`.
10. Server validates the edited payload again and writes the complete content package to Firestore.

---

## Loading UX

Generation must never show an unexplained spinner. While generation is running, the page shows a visible progress area with meaningful status text.

Expected progress labels:

- `Konu planı hazırlanıyor`
- `Ders içerikleri oluşturuluyor`
- `Quiz soruları hazırlanıyor`
- `Çıktı doğrulanıyor`

The first implementation can use a client-side progress timeline while one server action performs the generation. Streaming is not required for the first version.

---

## OpenAI Generation Strategy

Use a two-stage generation flow behind one user action:

1. Generate the path localization and lesson outline.
2. Generate lesson bodies, lesson extra fields, and quiz questions for each lesson.

This balances implementation complexity and reliability. It reduces the risk of a single oversized JSON response while keeping the UI simple.

OpenAI must not generate Firestore document IDs. The AI output contains only content and educational values. The server creates all IDs deterministically before save.

Use OpenAI Structured Outputs so the model response adheres to a defined schema. The generated output is still validated with Zod after it returns.

Required environment variables:

- `OPENAI_API_KEY`
- `OPENAI_MODEL`

`OPENAI_MODEL` should be read from environment configuration so the model can be changed without editing feature code.

---

## Firestore Mapping

The save action writes the existing schema:

```text
paths/{pathId}
  countryId, totalLessons, order, isPublished, createdAt, updatedAt
  └── localizations/{lang}: title, description

lessons/{lessonId}
  pathId, order, xpReward, estimatedMinutes
  └── localizations/{lang}: title, body, tips[], didYouKnow[], commonMistake[]

quizzes/{quizId}
  lessonId
  └── questions/{questionId}
      order, type, correctOptionId
      └── localizations/{lang}: question, explanation, options{optId: text}
```

Save defaults:

- `path.isPublished` is `true`.
- `path.totalLessons` equals the final edited lesson count.
- `path.order` is computed during save as the next order value for the selected country.
- `createdAt` and `updatedAt` use server timestamps.
- Lessons and quizzes do not receive publication fields because the schema does not define them.

Country documents are not modified.

---

## ID Ownership

The server owns all Firestore IDs.

- `pathId` is generated from `countryId` and the path title slug.
- If a `pathId` already exists, the server appends a deterministic suffix.
- `lessonId`, `quizId`, and `questionId` are generated from the final `pathId` and order values.
- Lesson order and question order start at 1 and remain editable before save.
- A final collision check runs during save to handle concurrent users creating the same topic.

IDs and relationship fields are hidden or readonly in the editor. The user edits content, not storage identity.

---

## Content Rules

Languages:

- Turkish localization is required.
- English localization is required.

Path localization:

- `title`
- `description`

Lesson document:

- `order`
- `xpReward`
- `estimatedMinutes`

Lesson localization:

- `title`
- `body`
- `tips`: 1 or 2 strings
- `didYouKnow`: exactly 1 string in an array
- `commonMistake`: exactly 1 string in an array

Quiz rules:

- Each lesson has exactly 1 quiz.
- Each quiz has the user-selected question count.
- Every question has `type: "multiple_choice"`.
- Every question has exactly 4 options.
- Option IDs are always `opt1`, `opt2`, `opt3`, `opt4`.
- `correctOptionId` must be one of those four option IDs.
- Turkish and English question localizations use the same option IDs.

---

## Editable Preview

After generation, the page renders one editable content package.

Editable fields:

- Path Turkish and English title/description
- Lesson order
- Lesson XP reward
- Lesson estimated minutes
- Lesson Turkish and English title/body/tips/didYouKnow/commonMistake
- Quiz question order
- Quiz correct option
- Quiz Turkish and English question/explanation/options

Readonly or system-owned fields:

- Selected country after generation
- `countryId`
- `pathId`
- `lessonId`
- `quizId`
- `questionId`
- Quiz question type, always `multiple_choice`
- Timestamp fields

The editor should use `react-hook-form` with reusable form components and shadcn/ui primitives, following the pattern introduced by the countries screen.

---

## Proposed Files

```text
app/ai-content-creator/page.tsx
app/ai-content-creator/actions.ts
components/ai-content-creator/ai-content-creator-client.tsx
components/ai-content-creator/generation-form.tsx
components/ai-content-creator/generation-progress.tsx
components/ai-content-creator/generated-content-editor.tsx
components/ai-content-creator/path-editor.tsx
components/ai-content-creator/lesson-editor.tsx
components/ai-content-creator/quiz-question-editor.tsx
lib/ai-content/prompt-builder.ts
lib/ai-content/schema.ts
lib/ai-content/ids.ts
lib/firebase/content-creator.ts
types/ai-content.ts
```

`components/Sidebar.tsx` should add an `AI Content Creator` route entry.

`lib/env.ts` should add OpenAI env readers without weakening the existing Firebase env handling.

---

## Error Handling

Generation errors:

- Missing OpenAI env produces a clear form-level error.
- OpenAI refusal or failed response produces a clear generation error.
- Invalid AI output schema produces a clear validation error and does not show a broken editor.

Firestore errors:

- Country load failure uses the existing `ErrorPanel` pattern.
- Save validation failure shows an action message and does not write partial content.
- Save write failure shows an action message and keeps the editable content on the page.

Validation must run on both client and server for generated and edited payloads.

---

## Edge Cases

- Lesson count outside 1-10 is rejected before generation.
- Question count outside 1-10 is rejected before generation.
- Missing `tr` or `en` localization is rejected.
- `tips` count outside 1-2 is rejected.
- `didYouKnow` count other than 1 is rejected.
- `commonMistake` count other than 1 is rejected.
- Quiz question with fewer or more than 4 options is rejected.
- Invalid `correctOptionId` is rejected.
- If the user edits generated content into an invalid shape, save is rejected with field-level errors where practical.
- Browser refresh or navigation loses unsaved generated content in the first version. Persistent drafts are out of scope.
- Firestore batch size is acceptable for the first-version limits: maximum 10 lessons and 100 questions.

---

## Out of Scope

- Auto-saving drafts
- Streaming OpenAI token output
- Image generation
- Publishing controls beyond `path.isPublished = true`
- Editing existing generated packages after save
- Supporting quiz types other than `multiple_choice`
- Generating more than one path per request

---

## Verification Plan

Before implementation is considered complete:

- Run `npm run typecheck`.
- Run `npm run lint`.
- Run `npx prettier . --check`.
- Manually verify `/ai-content-creator` renders.
- Manually verify client validation for required fields and numeric limits.
- If OpenAI credentials are available, test one small generation: 1 lesson and 1 question.
- If OpenAI credentials are unavailable or real API calls are skipped, report that explicitly.
