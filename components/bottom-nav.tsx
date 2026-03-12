"use client";

import { Home, TrendingUp, GraduationCap, Palette, Star } from "lucide-react";
import { cn } from "@/lib/utils";

type TabId = "home" | "growth" | "school" | "art" | "milestones";

interface BottomNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabs = [
  { id: "home" as const, label: "Home", Icon: Home, color: "bg-[oklch(0.55_0.18_140)]" },
  { id: "growth" as const, label: "Growth", Icon: TrendingUp, color: "bg-[oklch(0.7_0.15_200)]" },
  { id: "school" as const, label: "School", Icon: GraduationCap, color: "bg-[oklch(0.7_0.2_85)]" },
  { id: "art" as const, label: "Art", Icon: Palette, color: "bg-[oklch(0.6_0.2_150)]" },
  { id: "milestones" as const, label: "Stars", Icon: Star, color: "bg-[oklch(0.55_0.22_25)]" },
];

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t-4 safe-area-inset-bottom"
      style={{
        imageRendering: 'pixelated',
        backgroundColor: "var(--biome-nav-bg, oklch(0.45 0.08 55))",
        borderColor: "var(--biome-nav-border, oklch(0.3 0.04 55))",
      }}
    >
      <div className="mx-auto flex max-w-lg items-center justify-around px-1 py-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex min-h-[56px] min-w-[50px] flex-col items-center justify-center px-1 py-2 transition-all duration-150",
                isActive
                  ? `${tab.color} border-4 border-[oklch(0.3_0.04_55)] -translate-y-1`
                  : "text-[oklch(0.7_0.02_90)] hover:text-[oklch(0.95_0_0)]"
              )}
              style={{
                boxShadow: isActive ? 'inset -3px -3px 0 rgba(0,0,0,0.3), inset 3px 3px 0 rgba(255,255,255,0.2)' : 'none'
              }}
            >
              <div
                className={cn(
                  "transition-transform duration-150",
                  isActive && "scale-110"
                )}
              >
                <tab.Icon
                  size={22}
                  className={cn(isActive ? "text-[oklch(0.98_0_0)]" : "")}
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <span
                className={cn(
                  "mt-0.5 text-[10px] font-bold uppercase tracking-wide transition-all",
                  isActive ? "text-[oklch(0.98_0_0)]" : "opacity-70"
                )}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export type { TabId };
