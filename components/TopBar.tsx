"use client";

import { Menu, Sun, Moon } from "lucide-react";
import { useSidebarStore } from "@/stores/sidebar";
import { useThemeStore } from "@/stores/theme";
import { Button } from "@/components/ui/button";

export function TopBar() {
  const { toggle, isOpen } = useSidebarStore();
  const { theme, toggleTheme } = useThemeStore();

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={toggle}
        aria-label="Menüyü aç"
        aria-expanded={isOpen}
      >
        <Menu className="h-5 w-5" />
      </Button>
      <span className="hidden text-sm font-semibold md:block">Cultural Radar</span>
      <div className="ml-auto flex items-center gap-3">
        <span className="text-muted-foreground text-sm">Admin</span>
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Temayı değiştir">
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>
    </header>
  );
}
