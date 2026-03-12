"use client";

import { useState, useEffect, useCallback, createContext, useContext } from "react";
import { playAchievement } from "@/lib/sounds";

interface Achievement {
  id: number;
  title: string;
  description: string;
}

interface AchievementContextType {
  showAchievement: (title: string, description: string) => void;
}

const AchievementContext = createContext<AchievementContextType | undefined>(undefined);

export function useAchievement() {
  const ctx = useContext(AchievementContext);
  if (!ctx) throw new Error("useAchievement must be used within AchievementProvider");
  return ctx;
}

let nextId = 0;

export function AchievementProvider({ children }: { children: React.ReactNode }) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  const showAchievement = useCallback((title: string, description: string) => {
    const id = nextId++;
    setAchievements((prev) => [...prev, { id, title, description }]);
    playAchievement();
    setTimeout(() => {
      setAchievements((prev) => prev.filter((a) => a.id !== id));
    }, 4000);
  }, []);

  return (
    <AchievementContext.Provider value={{ showAchievement }}>
      {children}
      {/* Achievement toast overlay */}
      <div className="pointer-events-none fixed inset-x-0 top-20 z-[100] flex flex-col items-center gap-3">
        {achievements.map((a) => (
          <AchievementToast key={a.id} title={a.title} description={a.description} />
        ))}
      </div>
    </AchievementContext.Provider>
  );
}

function AchievementToast({ title, description }: { title: string; description: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    const t = setTimeout(() => setVisible(false), 3500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className={`pointer-events-auto transition-all duration-500 ${
        visible ? "translate-y-0 opacity-100" : "-translate-y-8 opacity-0"
      }`}
    >
      <div
        className="flex items-center gap-4 border-4 border-[oklch(0.5_0.15_85)] bg-[oklch(0.2_0.03_55)] px-5 py-3 min-w-[300px] max-w-[400px]"
        style={{
          imageRendering: "pixelated",
          boxShadow:
            "inset -3px -3px 0 rgba(0,0,0,0.4), inset 3px 3px 0 rgba(255,255,255,0.1), 0 6px 0 oklch(0.15 0.02 55)",
        }}
      >
        {/* Achievement icon */}
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center border-4 border-[oklch(0.5_0.15_85)] bg-[oklch(0.7_0.2_85)] enchant-glow"
          style={{ imageRendering: "pixelated" }}
        >
          <span className="text-xl">⭐</span>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-widest text-[oklch(0.7_0.2_85)]">
            Achievement Unlocked!
          </p>
          <p className="text-lg font-bold uppercase text-[oklch(0.98_0_0)] truncate">
            {title}
          </p>
          <p className="text-sm text-[oklch(0.7_0.02_90)] truncate">{description}</p>
        </div>
      </div>
    </div>
  );
}
