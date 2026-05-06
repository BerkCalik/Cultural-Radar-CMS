# Countries Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `app/countries/page.tsx` into a Firestore-backed countries management page with list, create, and edit operations.

**Architecture:** Keep Firebase Admin access in `lib/firebase/countries.ts`, expose mutations through `app/countries/actions.ts`, and keep the interactive form/table in client components under `components/countries/`. The Firestore schema stays unchanged: `countries/{countryId}` plus `countries/{countryId}/localizations/{lang}`.

**Tech Stack:** Next.js 16 App Router, React Server Components, Server Actions, Firebase Admin SDK, React Hook Form, Zod, TypeScript strict, Tailwind CSS.

---

### Task 1: Dependencies

**Files:**

- Modify: `package.json`
- Modify: `package-lock.json`

- [x] Install `react-hook-form`, `@hookform/resolvers`, and `zod`.
- [x] Confirm package lock updates are limited to those dependencies.

### Task 2: Types And Firebase Service

**Files:**

- Create: `types/country.ts`
- Create: `lib/firebase/countries.ts`

- [x] Define `CountryLocalization`, `Country`, and `CountryMutationInput` interfaces.
- [x] Read countries ordered by `order`, then `countryCode`.
- [x] Read localization subdocuments without changing the schema.
- [x] Create countries with `createdAt` and `updatedAt` server timestamps.
- [x] Update countries with `updatedAt` server timestamp.
- [x] Keep `countryId`, `createdAt`, and `updatedAt` system-managed.

### Task 3: Validation And Server Actions

**Files:**

- Create: `lib/countries/schema.ts`
- Create: `app/countries/actions.ts`

- [x] Add a Zod schema for country forms.
- [x] Validate create and update payloads in Server Actions.
- [x] Prevent update actions from changing `countryId` and preserve existing `countryCode`.
- [x] Revalidate `/countries` after successful mutations.
- [x] Return serializable action state for form feedback.

### Task 4: Client UI

**Files:**

- Create: `components/countries/country-form.tsx`
- Create: `components/countries/countries-table.tsx`
- Modify: `app/countries/page.tsx`

- [x] Build a React Hook Form component using the Zod resolver.
- [x] Show readonly fields during edit: `countryId`, `countryCode`, `createdAt`, `updatedAt`.
- [x] Provide create and edit modes with the same form component.
- [x] Show a table with publication status, region, order, localization, and update time.
- [x] Do not add any delete button or delete action.

### Task 5: Verification

**Files:**

- Verify project files only.

- [x] Run `npm run typecheck`.
- [x] Run `npm run lint`.
- [x] Run `npx prettier . --check`.
- [x] Start or reuse the dev server and confirm `/countries` renders.
