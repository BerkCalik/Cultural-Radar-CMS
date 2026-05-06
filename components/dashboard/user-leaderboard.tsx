import type { DashboardLeaderboardUser } from "@/types/dashboard";

function getInitial(name: string) {
  return name.slice(0, 1).toLocaleUpperCase("tr-TR");
}

export function UserLeaderboard({ users }: { users: DashboardLeaderboardUser[] }) {
  return (
    <section className="rounded-md border p-5">
      <h2 className="font-semibold">Aktif kullanıcılar</h2>
      <div className="mt-4 space-y-3">
        {users.length > 0 ? (
          users.map((user, index) => (
            <div key={user.uid} className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-sm font-semibold">
                {getInitial(user.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{user.name}</div>
                <div className="text-muted-foreground truncate text-xs">
                  {user.email ?? user.uid}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="font-semibold tabular-nums">{user.weeklyXp} XP</div>
                <div className="text-muted-foreground text-xs tabular-nums">
                  #{index + 1} · {user.streakDays} gün
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-muted-foreground rounded-md border border-dashed p-4 text-sm">
            Liderlik için kullanıcı profili yok.
          </div>
        )}
      </div>
    </section>
  );
}
