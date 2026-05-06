# Firebase Auth Users Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show Firebase Auth users on `/users` with their matching Firestore `users/{uid}` profile data.

**Architecture:** Keep Firebase Admin SDK server-only under `lib/firebase/`. The `/users` page remains an async Server Component and receives normalized `CmsUser` records from a service function. Credentials are read from environment variables, not from a committed service account file.

**Tech Stack:** Next.js 16 App Router, TypeScript strict, Firebase Admin SDK, Tailwind CSS v4.

---

### Task 1: Firebase Admin Setup

**Files:**

- Create: `lib/env.ts`
- Create: `lib/firebase/admin.ts`
- Modify: `.gitignore`
- Create: `.env.example`

- [x] Add `firebase-admin` dependency with `npm install firebase-admin`.
- [x] Add required Firebase Admin environment variable reads.
- [x] Initialize a singleton Admin app for server-side use.
- [x] Ignore local service account JSON files and allow `.env.example` to be committed.

### Task 2: User Data Boundary

**Files:**

- Create: `types/user.ts`
- Create: `lib/firebase/users.ts`

- [x] Define Firestore profile and merged CMS user interfaces.
- [x] List Firebase Auth users with pagination.
- [x] Read matching Firestore `users/{uid}` profile documents.
- [x] Merge missing Firestore profiles gracefully.

### Task 3: Users Page

**Files:**

- Modify: `app/users/page.tsx`

- [x] Render an async Server Component.
- [x] Show summary stats and a dense table for Auth + Firestore fields.
- [x] Show a readable error panel when Firebase credentials or reads fail.

### Task 4: Verification

- [x] Run `npm run typecheck`.
- [x] Run `npm run lint`.
