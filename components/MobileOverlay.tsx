"use client";

import { useSidebarStore } from "@/stores/sidebar";

export function MobileOverlay() {
  const { isOpen, close } = useSidebarStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={close} aria-hidden="true" />
  );
}
