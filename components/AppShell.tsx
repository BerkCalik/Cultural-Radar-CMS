"use client";

import { useEffect } from "react";
import { useSidebarStore } from "@/stores/sidebar";
import { useThemeStore } from "@/stores/theme";
import { TopBar } from "@/components/TopBar";
import { Sidebar } from "@/components/Sidebar";
import { MobileOverlay } from "@/components/MobileOverlay";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { open, close } = useSidebarStore();

  useEffect(() => {
    useThemeStore.getState().initializeTheme();
  }, []);

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
      if (e.matches) {
        open();
      } else {
        close();
      }
    };
    handleChange(mql);
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, [open, close]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
      <MobileOverlay />
    </div>
  );
}
