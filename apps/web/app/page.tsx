"use client";

import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { DataProvider } from "@/lib/data-context";
import { LoginScreen } from "@/components/login-screen";
import { AchievementProvider } from "@/components/achievement-toast";
import { BiomeProvider, BiomeSelector } from "@/components/biome-theme";
import { BottomNav, TabId } from "@/components/bottom-nav";
import { FloatingDecorations } from "@/components/floating-decorations";
import { DayNightCycle } from "@/components/day-night-cycle";
import { MobSpawner } from "@/components/mob-spawner";
import { XpBar } from "@/components/xp-bar";
import { TorchCursor } from "@/components/torch-cursor";
import { WeatherSystem } from "@/components/weather-system";
import { TradingVillager } from "@/components/trading-villager";
import { PotionEffects } from "@/components/potion-effects";
import { HomeTab } from "@/components/tabs/home-tab";
import { GrowthTab } from "@/components/tabs/growth-tab";
import { SchoolTab } from "@/components/tabs/school-tab";
import { ArtTab } from "@/components/tabs/art-tab";
import { MilestonesTab } from "@/components/tabs/milestones-tab";
import { ReminderBadge } from "@/components/reminders-section";
import { SettingsModal } from "@/components/settings-modal";
import { useData } from "@/lib/data-context";
import { Pickaxe, LogOut } from "lucide-react";
import { playTabClick } from "@/lib/sounds";

function AuthGate() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center" style={{ background: "oklch(0.3 0.08 200)" }}><Pickaxe className="h-12 w-12 text-[oklch(0.7_0.15_140)] animate-spin" /></div>;
  if (!user) return <LoginScreen />;
  return (
    <DataProvider>
      <AchievementProvider>
        <AppContent />
      </AchievementProvider>
    </DataProvider>
  );
}

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [isLoaded, setIsLoaded] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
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

  const { user, logout } = useAuth();
  const { selectedChildId } = useData();

  return (
    <div className="min-h-screen" style={{ background: "var(--biome-sky, oklch(0.75 0.12 220))" }}>
      <TorchCursor />
      <DayNightCycle />
      <FloatingDecorations />
      <MobSpawner />
      <WeatherSystem />
      <TradingVillager />
      <PotionEffects />

      {/* Header */}
      <header
        className="sticky top-0 z-40 border-b-4 safe-area-inset-top"
        style={{
          imageRendering: "pixelated",
          backgroundColor: "var(--biome-header-bg, oklch(0.45 0.08 55))",
          borderColor: "var(--biome-header-border, oklch(0.3 0.04 55))",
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
                {user?.name || "Track your miner"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {selectedChildId && (
              <ReminderBadge childId={selectedChildId} onClick={() => handleTabChange("home")} />
            )}
            <BiomeSelector onClick={() => setShowSettings(true)} />
            <button
              onClick={logout}
              className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.55_0.22_25)] p-2 hover:bg-[oklch(0.6_0.22_25)] transition-colors"
              style={{ imageRendering: 'pixelated' }}
              title="Logout"
            >
              <LogOut className="h-4 w-4 text-[oklch(0.98_0_0)]" />
            </button>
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

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <BiomeProvider>
        <AuthGate />
      </BiomeProvider>
    </AuthProvider>
  );
}
