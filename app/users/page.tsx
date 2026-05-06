import { AlertCircle, BadgeCheck, ShieldOff, UserRound } from "lucide-react";
import { getCmsUsers } from "@/lib/firebase/users";
import type { CmsUser } from "@/types/user";

function formatDate(value: string | null) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getDisplayName(user: CmsUser) {
  return user.displayName || user.email || user.uid;
}

function getInitial(user: CmsUser) {
  return getDisplayName(user).slice(0, 1).toLocaleUpperCase("tr-TR");
}

function UsersErrorPanel({ message }: { message: string }) {
  return (
    <div className="border-destructive/30 bg-destructive/5 rounded-md border p-4 text-sm">
      <div className="flex items-start gap-3">
        <AlertCircle className="text-destructive mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-destructive font-semibold">Kullanıcılar yüklenemedi</h2>
          <p className="text-muted-foreground mt-1">{message}</p>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ user }: { user: CmsUser }) {
  if (user.disabled) {
    return (
      <span className="border-destructive/30 text-destructive inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium">
        <ShieldOff className="h-3.5 w-3.5" aria-hidden="true" />
        Pasif
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 px-2 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
      Aktif
    </span>
  );
}

function UserTable({ users }: { users: CmsUser[] }) {
  if (users.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-8 text-center">
        <UserRound className="text-muted-foreground mx-auto h-8 w-8" aria-hidden="true" />
        <h2 className="mt-3 font-semibold">Kullanıcı bulunamadı</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Firebase Auth içinde kayıtlı kullanıcı yok.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] text-sm">
          <thead className="bg-muted/50 text-muted-foreground border-b text-left text-xs uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Kullanıcı</th>
              <th className="px-4 py-3 font-medium">Durum</th>
              <th className="px-4 py-3 font-medium">Dil</th>
              <th className="px-4 py-3 text-right font-medium">Seviye</th>
              <th className="px-4 py-3 text-right font-medium">XP</th>
              <th className="px-4 py-3 text-right font-medium">Haftalık XP</th>
              <th className="px-4 py-3 text-right font-medium">Seri</th>
              <th className="px-4 py-3 text-right font-medium">Rozet</th>
              <th className="px-4 py-3 font-medium">Aktif Yol</th>
              <th className="px-4 py-3 font-medium">Son Giriş</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((user) => (
              <tr key={user.uid} className="hover:bg-muted/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary text-primary-foreground flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-sm font-semibold">
                      {getInitial(user)}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-medium">{getDisplayName(user)}</div>
                      <div className="text-muted-foreground truncate text-xs">
                        {user.email ?? user.uid}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge user={user} />
                </td>
                <td className="px-4 py-3">{user.profile?.contentLanguage ?? "-"}</td>
                <td className="px-4 py-3 text-right tabular-nums">{user.profile?.level ?? "-"}</td>
                <td className="px-4 py-3 text-right tabular-nums">{user.profile?.totalXp ?? 0}</td>
                <td className="px-4 py-3 text-right tabular-nums">{user.profile?.weeklyXp ?? 0}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {user.profile?.streakDays ?? 0}
                </td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {user.profile?.unlockedBadgeIds?.length ?? 0}
                </td>
                <td className="text-muted-foreground max-w-[180px] truncate px-4 py-3">
                  {user.profile?.activePathId ?? "-"}
                </td>
                <td className="text-muted-foreground px-4 py-3 whitespace-nowrap">
                  {formatDate(user.lastSignInTime)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default async function UsersPage() {
  let users: CmsUser[] = [];
  let errorMessage: string | null = null;

  try {
    users = await getCmsUsers();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Beklenmeyen bir Firebase hatası oluştu.";
  }

  const activeUsers = users.filter((user) => !user.disabled).length;
  const anonymousUsers = users.filter((user) => user.profile?.isAnonymous).length;
  const usersWithProfiles = users.filter((user) => user.profile).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Kullanıcılar</h1>
        <p className="text-muted-foreground mt-2">
          Firebase Auth kayıtları Firestore kullanıcı profilleriyle birleştirilir.
        </p>
      </div>

      {errorMessage ? (
        <UsersErrorPanel message={errorMessage} />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-md border p-4">
              <div className="text-muted-foreground text-sm">Toplam kullanıcı</div>
              <div className="mt-2 text-2xl font-semibold tabular-nums">{users.length}</div>
            </div>
            <div className="rounded-md border p-4">
              <div className="text-muted-foreground text-sm">Aktif hesap</div>
              <div className="mt-2 text-2xl font-semibold tabular-nums">{activeUsers}</div>
            </div>
            <div className="rounded-md border p-4">
              <div className="text-muted-foreground text-sm">Profil dokümanı</div>
              <div className="mt-2 text-2xl font-semibold tabular-nums">
                {usersWithProfiles}
                <span className="text-muted-foreground ml-2 text-sm font-normal">
                  anonim: {anonymousUsers}
                </span>
              </div>
            </div>
          </div>

          <UserTable users={users} />
        </>
      )}
    </div>
  );
}
