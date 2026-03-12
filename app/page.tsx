"use client";

import { useState, useEffect } from "react";
import { DataProvider } from "@/lib/data-context";
import { AchievementProvider } from "@/components/achievement-toast";
import { BottomNav, TabId } from "@/components/bottom-nav";
import { FloatingDecorations } from "@/components/floating-decorations";
import { DayNightCycle } from "@/components/day-night-cycle";
import { MobSpawner } from "@/components/mob-spawner";
import { XpBar } from "@/components/xp-bar";

import { HomeTab } from "@/components/tabs/home-tab";
import { GrowthTab } from "@/components/tabs/growth-tab";
import { SchoolTab } from "@/components/tabs/school-tab";
import { ArtTab } from "@/components/tabs/art-tab";
import { MilestonesTab } from "@/components/tabs/milestones-tab";
import { Pickaxe } from "lucide-react";
import { playTabClick } from "@/lib/sounds";

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleTabChange = (tab: TabId) => {
    if (tab !== activeTab) {
      playTabClick();
      setActiveTab(tab);
    }
  };

  const handleNavigate = (tab: "growth" | "school" | "art" | "milestones") => {
    playTabClick();
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen">
      <DayNightCycle />
      <FloatingDecorations />
      <MobSpawner />
      {/* Header - Minecraft inventory style */}
      <header
        className="sticky top-0 z-40 border-b-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] safe-area-inset-top"
        style={{
          imageRendering: "pixelated",
          boxShadow:
            "inset 0 -4px 0 rgba(0,0,0,0.3), inset 0 4px 0 rgba(255,255,255,0.1)",
        }}
      >
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center border-4 border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)] animate-item-bounce enchant-glow"
              style={{ imageRendering: "pixelated" }}
            >
              <Pickaxe className="h-6 w-6 text-[oklch(0.98_0_0)]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wider">
                KiddiCraft
              </h1>
              <p className="text-base text-[oklch(0.7_0.02_90)] uppercase">
                Track your miner
              </p>
            </div>
          </div>
        </div>
        {/* XP Bar */}
        <XpBar />
      </header>

      {/* Main Content */}
      <main
        className={`mx-auto max-w-lg px-4 pb-28 pt-6 transition-all duration-300 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      >
        {activeTab === "home" && <HomeTab onNavigate={handleNavigate} />}
        {activeTab === "growth" && <GrowthTab />}
        {activeTab === "school" && <SchoolTab />}
        {activeTab === "art" && <ArtTab />}
        {activeTab === "milestones" && <MilestonesTab />}
      </main>

      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
    </div>
  );
}

export default function Home() {
  return (
    <DataProvider>
      <AchievementProvider>
        <AppContent />
      </AchievementProvider>
    </DataProvider>
  );
}
