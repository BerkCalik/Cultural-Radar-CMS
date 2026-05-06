export interface DashboardKpi {
  id: string;
  label: string;
  value: string;
  detail: string;
}

export interface DashboardWeeklyActivityPoint {
  date: string;
  label: string;
  xp: number;
  completedLessons: number;
}

export interface DashboardLanguageSegment {
  language: string;
  users: number;
  percentage: number;
}

export interface DashboardContentHealthItem {
  id: string;
  label: string;
  value: string;
  detail: string;
  tone: "neutral" | "success" | "warning";
}

export interface DashboardLeaderboardUser {
  uid: string;
  name: string;
  email: string | null;
  totalXp: number;
  weeklyXp: number;
  streakDays: number;
  level: number;
}

export interface DashboardSummary {
  generatedAt: string;
  kpis: DashboardKpi[];
  weeklyActivity: DashboardWeeklyActivityPoint[];
  languageDistribution: DashboardLanguageSegment[];
  countryPublishRatio: number;
  publishedCountries: number;
  totalCountries: number;
  contentHealth: DashboardContentHealthItem[];
  leaderboard: DashboardLeaderboardUser[];
}
