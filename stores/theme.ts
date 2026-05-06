import { create } from "zustand";

type Theme = "light" | "dark";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem("theme") as Theme | null;
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

interface ThemeState {
  theme: Theme;
  initializeTheme: () => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()((set, get) => ({
  theme: "light",
  initializeTheme: () => {
    const initial = getInitialTheme();
    applyTheme(initial);
    set({ theme: initial });
  },
  toggleTheme: () => {
    if (typeof window !== "undefined") {
      const next = get().theme === "light" ? "dark" : "light";
      localStorage.setItem("theme", next);
      applyTheme(next);
      set({ theme: next });
    }
  },
}));
