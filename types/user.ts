export interface WeeklyActivityEntry {
  date?: string;
  xp?: number;
  completedLessonCount?: number;
}

export interface FirestoreUserProfile {
  uid?: string;
  email?: string | null;
  displayName?: string | null;
  photoURL?: string | null;
  isAnonymous?: boolean;
  contentLanguage?: string | null;
  activePathId?: string | null;
  totalXp?: number;
  weeklyXp?: number;
  streakDays?: number;
  level?: number;
  nextLevelXpRemaining?: number;
  weeklyActivity?: WeeklyActivityEntry[];
  unlockedBadgeIds?: string[];
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface CmsUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  disabled: boolean;
  emailVerified: boolean;
  phoneNumber: string | null;
  providerIds: string[];
  creationTime: string | null;
  lastSignInTime: string | null;
  profile: FirestoreUserProfile | null;
}
