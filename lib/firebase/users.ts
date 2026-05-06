import type { UserRecord } from "firebase-admin/auth";
import type { DocumentData, DocumentSnapshot } from "firebase-admin/firestore";
import { getAdminAuth, getAdminFirestore } from "@/lib/firebase/admin";
import type { CmsUser, FirestoreUserProfile } from "@/types/user";

const AUTH_PAGE_SIZE = 1000;
const FIRESTORE_GET_CHUNK_SIZE = 300;

function toIsoString(value: unknown): string | null {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate().toISOString();
  }

  return null;
}

function toNumber(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

function toStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function mapFirestoreProfile(
  snapshot: DocumentSnapshot<DocumentData>,
): FirestoreUserProfile | null {
  if (!snapshot.exists) {
    return null;
  }

  const data = snapshot.data();

  if (!data) {
    return null;
  }

  return {
    uid: typeof data.uid === "string" ? data.uid : snapshot.id,
    email: typeof data.email === "string" ? data.email : null,
    displayName: typeof data.displayName === "string" ? data.displayName : null,
    photoURL: typeof data.photoURL === "string" ? data.photoURL : null,
    isAnonymous: typeof data.isAnonymous === "boolean" ? data.isAnonymous : false,
    contentLanguage: typeof data.contentLanguage === "string" ? data.contentLanguage : null,
    activePathId: typeof data.activePathId === "string" ? data.activePathId : null,
    totalXp: toNumber(data.totalXp) ?? 0,
    weeklyXp: toNumber(data.weeklyXp) ?? 0,
    streakDays: toNumber(data.streakDays) ?? 0,
    level: toNumber(data.level) ?? 1,
    nextLevelXpRemaining: toNumber(data.nextLevelXpRemaining) ?? 0,
    weeklyActivity: Array.isArray(data.weeklyActivity) ? data.weeklyActivity : [],
    unlockedBadgeIds: toStringArray(data.unlockedBadgeIds),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapCmsUser(user: UserRecord, profile: FirestoreUserProfile | null): CmsUser {
  return {
    uid: user.uid,
    email: user.email ?? profile?.email ?? null,
    displayName: user.displayName ?? profile?.displayName ?? null,
    photoURL: user.photoURL ?? profile?.photoURL ?? null,
    disabled: user.disabled,
    emailVerified: user.emailVerified,
    phoneNumber: user.phoneNumber ?? null,
    providerIds: user.providerData.map((provider) => provider.providerId),
    creationTime: user.metadata.creationTime ?? profile?.createdAt ?? null,
    lastSignInTime: user.metadata.lastSignInTime ?? null,
    profile,
  };
}

async function listAuthUsers(): Promise<UserRecord[]> {
  const auth = getAdminAuth();
  const users: UserRecord[] = [];
  let pageToken: string | undefined;

  do {
    const page = await auth.listUsers(AUTH_PAGE_SIZE, pageToken);
    users.push(...page.users);
    pageToken = page.pageToken;
  } while (pageToken);

  return users;
}

async function getFirestoreProfiles(uids: string[]): Promise<Map<string, FirestoreUserProfile>> {
  const db = getAdminFirestore();
  const profiles = new Map<string, FirestoreUserProfile>();

  for (let start = 0; start < uids.length; start += FIRESTORE_GET_CHUNK_SIZE) {
    const chunk = uids.slice(start, start + FIRESTORE_GET_CHUNK_SIZE);
    const refs = chunk.map((uid) => db.collection("users").doc(uid));
    const snapshots = await db.getAll(...refs);

    snapshots.forEach((snapshot) => {
      const profile = mapFirestoreProfile(snapshot);

      if (profile) {
        profiles.set(snapshot.id, profile);
      }
    });
  }

  return profiles;
}

export async function getCmsUsers(): Promise<CmsUser[]> {
  const authUsers = await listAuthUsers();
  const profiles = await getFirestoreProfiles(authUsers.map((user) => user.uid));

  return authUsers
    .map((user) => mapCmsUser(user, profiles.get(user.uid) ?? null))
    .sort((a, b) => {
      const aCreatedAt = a.creationTime ? Date.parse(a.creationTime) : 0;
      const bCreatedAt = b.creationTime ? Date.parse(b.creationTime) : 0;

      return bCreatedAt - aCreatedAt;
    });
}
