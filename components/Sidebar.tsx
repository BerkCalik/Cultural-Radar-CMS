"use client";

import {
  Home,
  Users,
  Globe,
  BookOpen,
  HelpCircle,
  Award,
  ChevronLeft,
  ChevronRight,
  LibraryBig,
  WandSparkles,
} from "lucide-react";
import { useSidebarStore } from "@/stores/sidebar";
import { SidebarItem } from "@/components/SidebarItem";
import { cn } from "@/lib/utils";

const menuItems = [
  { href: "/", label: "Anasayfa", icon: Home },
  { href: "/users", label: "Kullanıcılar", icon: Users },
  { href: "/countries", label: "Ülkeler", icon: Globe },
  { href: "/ai-content-creator", label: "AI Content Creator", icon: WandSparkles },
  { href: "/paths", label: "Konular", icon: LibraryBig },
  { href: "/lessons", label: "Dersler", icon: BookOpen },
  { href: "/quizzes", label: "Quizler", icon: HelpCircle },
  { href: "/badges", label: "Badgeler", icon: Award },
];

export function Sidebar() {
  const { isOpen, toggle, close } = useSidebarStore();
  const collapsed = !isOpen;

  const renderNav = (isCollapsed: boolean, onItemClick?: () => void) => (
    <nav className="flex-1 space-y-1 overflow-y-auto p-3">
      {menuItems.map((item) => (
        <SidebarItem
          key={item.href}
          href={item.href}
          label={item.label}
          icon={item.icon}
          collapsed={isCollapsed}
          onClick={onItemClick}
        />
      ))}
    </nav>
  );

  return (
    <>
      <aside
        aria-label="Mobile navigation"
        className={cn(
          "bg-background fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r transition-transform duration-200 md:hidden",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center justify-between border-b px-4">
          <span className="font-semibold">Cultural Radar</span>
        </div>
        {renderNav(false, close)}
      </aside>

      <aside
        aria-label="Desktop navigation"
        className={cn(
          "bg-background hidden border-r transition-all duration-200 md:flex md:flex-col",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <div className="flex h-14 items-center border-b px-4">
          {!collapsed && <span className="font-semibold">Cultural Radar</span>}
          <button
            type="button"
            onClick={toggle}
            aria-label={collapsed ? "Genişlet" : "Daralt"}
            aria-expanded={isOpen}
            className={cn("hover:bg-accent ml-auto rounded-md p-1", collapsed && "mx-auto")}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        {renderNav(collapsed)}
      </aside>
    </>
  );
}
