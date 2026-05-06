import type { Country } from "@/types/country";
import type {
  DashboardContentHealthItem,
  DashboardLanguageSegment,
  DashboardLeaderboardUser,
  DashboardSummary,
  DashboardWeeklyActivityPoint,
} from "@/types/dashboard";
import type { CmsUser, WeeklyActivityEntry } from "@/types/user";

const REQUIRED_LOCALIZATIONS = ["en", "tr"];
const WEEKDAY_FORMATTER = new Intl.DateTimeFormat("tr-TR", {
  weekday: "short",
});
const NUMBER_FORMATTER = new Intl.NumberFormat("tr-TR");

function formatNumber(value: number): string {
  return NUMBER_FORMATTER.format(Math.round(value));
}

function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getLastSevenDays(now: Date): DashboardWeeklyActivityPoint[] {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (6 - index));
    const key = toDateKey(date);

    return {
      date: key,
      label: WEEKDAY_FORMATTER.format(date),
      xp: 0,
      completedLessons: 0,
    };
  });
}

function addWeeklyActivity(
  points: DashboardWeeklyActivityPoint[],
  weeklyActivity: WeeklyActivityEntry[] | undefined,
) {
  const pointByDate = new Map(points.map((point) => [point.date, point]));

  weeklyActivity?.forEach((entry) => {
    if (typeof entry.date !== "string") {
      return;
    }

    const point = pointByDate.get(entry.date.slice(0, 10));

    if (!point) {
      return;
    }

    point.xp += typeof entry.xp === "number" ? entry.xp : 0;
    point.completedLessons +=
      typeof entry.completedLessonCount === "number" ? entry.completedLessonCount : 0;
  });
}

function getLanguageDistribution(users: CmsUser[]): DashboardLanguageSegment[] {
  const counts = new Map<string, number>();
  const profiledUsers = users.filter((user) => user.profile);

  profiledUsers.forEach((user) => {
    const language = user.profile?.contentLanguage || "belirsiz";
    counts.set(language, (counts.get(language) ?? 0) + 1);
  });

  return Array.from(counts.entries())
    .map(([language, count]) => ({
      language,
      users: count,
      percentage: profiledUsers.length > 0 ? Math.round((count / profiledUsers.length) * 100) : 0,
    }))
    .sort((a, b) => b.users - a.users);
}

function getMissingLocalizationCount(countries: Country[]): number {
  return countries.filter((country) => {
    const languages = new Set(country.localizations.map((localization) => localization.lang));
    return REQUIRED_LOCALIZATIONS.some((language) => !languages.has(language));
  }).length;
}

function getLeaderboard(users: CmsUser[]): DashboardLeaderboardUser[] {
  return users
    .filter((user) => user.profile)
    .map((user) => ({
      uid: user.uid,
      name: user.displayName || user.email || user.uid,
      email: user.email,
      totalXp: user.profile?.totalXp ?? 0,
      weeklyXp: user.profile?.weeklyXp ?? 0,
      streakDays: user.profile?.streakDays ?? 0,
      level: user.profile?.level ?? 1,
    }))
    .sort((a, b) => {
      if (b.weeklyXp !== a.weeklyXp) {
        return b.weeklyXp - a.weeklyXp;
      }

      if (b.streakDays !== a.streakDays) {
        return b.streakDays - a.streakDays;
      }

      return b.totalXp - a.totalXp;
    })
    .slice(0, 5);
}

function getContentHealth(countries: Country[]): DashboardContentHealthItem[] {
  const publishedCountries = countries.filter((country) => country.isPublished).length;
  const missingLocalizations = getMissingLocalizationCount(countries);
  const regions = new Set(countries.map((country) => country.region).filter(Boolean));

  return [
    {
      id: "countries",
      label: "Ülke içeriği",
      value: `${publishedCountries}/${countries.length}`,
      detail: "Yayındaki ülke sayısı",
      tone: publishedCountries === countries.length && countries.length > 0 ? "success" : "neutral",
    },
    {
      id: "localizations",
      label: "Lokalizasyon",
      value: formatNumber(missingLocalizations),
      detail: "TR veya EN çevirisi eksik ülke",
      tone: countries.length === 0 ? "neutral" : missingLocalizations > 0 ? "warning" : "success",
    },
    {
      id: "regions",
      label: "Bölge kapsamı",
      value: formatNumber(regions.size),
      detail: "Tanımlı bölge",
      tone: regions.size > 0 ? "success" : "neutral",
    },
  ];
}

export function createDashboardSummary(
  users: CmsUser[],
  countries: Country[],
  now = new Date(),
): DashboardSummary {
  const activeUsers = users.filter((user) => !user.disabled).length;
  const profiledUsers = users.filter((user) => user.profile);
  const weeklyXp = profiledUsers.reduce((total, user) => total + (user.profile?.weeklyXp ?? 0), 0);
  const averageStreak =
    profiledUsers.length > 0
      ? profiledUsers.reduce((total, user) => total + (user.profile?.streakDays ?? 0), 0) /
        profiledUsers.length
      : 0;
  const publishedCountries = countries.filter((country) => country.isPublished).length;
  const missingLocalizations = getMissingLocalizationCount(countries);
  const weeklyActivity = getLastSevenDays(now);

  users.forEach((user) => addWeeklyActivity(weeklyActivity, user.profile?.weeklyActivity));

  return {
    generatedAt: now.toISOString(),
    kpis: [
      {
        id: "users",
        label: "Toplam kullanıcı",
        value: formatNumber(users.length),
        detail: `${formatNumber(activeUsers)} aktif hesap`,
      },
      {
        id: "profiles",
        label: "Profil dokümanı",
        value: formatNumber(profiledUsers.length),
        detail: `${formatNumber(users.length - profiledUsers.length)} eksik profil`,
      },
      {
        id: "weekly-xp",
        label: "Haftalık XP",
        value: formatNumber(weeklyXp),
        detail: "Kullanıcı profillerinden",
      },
      {
        id: "streak",
        label: "Ortalama seri",
        value: formatNumber(averageStreak),
        detail: "Gün bazında",
      },
      {
        id: "published-countries",
        label: "Yayındaki ülkeler",
        value: `${formatNumber(publishedCountries)}/${formatNumber(countries.length)}`,
        detail: "Ülke koleksiyonu",
      },
      {
        id: "missing-localizations",
        label: "Eksik lokalizasyon",
        value: formatNumber(missingLocalizations),
        detail: "TR/EN kontrolü",
      },
    ],
    weeklyActivity,
    languageDistribution: getLanguageDistribution(users),
    countryPublishRatio:
      countries.length > 0 ? Math.round((publishedCountries / countries.length) * 100) : 0,
    publishedCountries,
    totalCountries: countries.length,
    contentHealth: getContentHealth(countries),
    leaderboard: getLeaderboard(users),
  };
}
