"use client";

import { useData } from "@/lib/data-context";
import { useEffect, useState } from "react";
import { playXpOrb } from "@/lib/sounds";

// XP thresholds per level
const XP_PER_LEVEL = [0, 5, 12, 22, 35, 50, 70, 95, 125, 160, 200, 250, 310, 380, 460, 550, 650, 770, 900, 1050];

function getLevel(xp: number): { level: number; currentXp: number; nextLevelXp: number; progress: number } {
  let level = 0;
  for (let i = XP_PER_LEVEL.length - 1; i >= 0; i--) {
    if (xp >= XP_PER_LEVEL[i]) {
      level = i;
      break;
    }
  }
  const currentLevelXp = XP_PER_LEVEL[level] || 0;
  const nextLevelXp = XP_PER_LEVEL[level + 1] || currentLevelXp + 50;
  const progress = (xp - currentLevelXp) / (nextLevelXp - currentLevelXp);
  return { level, currentXp: xp - currentLevelXp, nextLevelXp: nextLevelXp - currentLevelXp, progress: Math.min(progress, 1) };
}

// XP values: child=10, growth=3, school=5, art=4, milestone=5
function calculateXp(data: { children: any[]; growthRecords: any[]; schoolReports: any[]; artworks: any[]; milestones: any[] }): number {
  return (
    data.children.length * 10 +
    data.growthRecords.length * 3 +
    data.schoolReports.length * 5 +
    data.artworks.length * 4 +
    data.milestones.length * 5
  );
}

export function XpBar() {
  const { data } = useData();
  const [displayXp, setDisplayXp] = useState(0);
  const [prevLevel, setPrevLevel] = useState(0);
  const [levelUpFlash, setLevelUpFlash] = useState(false);

  const totalXp = calculateXp(data);
  const { level, currentXp, nextLevelXp, progress } = getLevel(totalXp);

  // Animate XP changes
  useEffect(() => {
    if (totalXp > displayXp) {
      const diff = totalXp - displayXp;
      const step = Math.max(1, Math.floor(diff / 15));
      const timer = setInterval(() => {
        setDisplayXp((prev) => {
          const next = prev + step;
          if (next >= totalXp) {
            clearInterval(timer);
            return totalXp;
          }
          return next;
        });
      }, 30);
      return () => clearInterval(timer);
    }
    setDisplayXp(totalXp);
  }, [totalXp]);

  // Level up detection
  useEffect(() => {
    if (level > prevLevel && prevLevel > 0) {
      playXpOrb();
      setLevelUpFlash(true);
      setTimeout(() => setLevelUpFlash(false), 1500);
    }
    setPrevLevel(level);
  }, [level]);

  if (data.children.length === 0) return null;

  return (
    <div className="mx-auto flex max-w-lg items-center gap-2 px-4 py-1.5">
      {/* Level badge */}
      <div
        className={`flex h-7 w-7 shrink-0 items-center justify-center border-2 border-[oklch(0.4_0.14_140)] bg-[oklch(0.55_0.18_140)] text-xs font-bold text-[oklch(0.98_0_0)] transition-all ${
          levelUpFlash ? "scale-125 enchant-glow" : ""
        }`}
        style={{ imageRendering: "pixelated" }}
      >
        {level}
      </div>

      {/* XP bar */}
      <div className="relative h-3 flex-1 border-2 border-[oklch(0.2_0.02_55)] bg-[oklch(0.15_0.01_55)]">
        <div
          className="absolute inset-y-0 left-0 transition-all duration-700 ease-out"
          style={{
            width: `${progress * 100}%`,
            background: "linear-gradient(180deg, oklch(0.65 0.2 140) 0%, oklch(0.45 0.18 140) 100%)",
            boxShadow: "inset 0 -1px 0 oklch(0.35 0.15 140), inset 0 1px 0 oklch(0.75 0.18 140)",
            imageRendering: "pixelated",
          }}
        />
        {/* Level up flash */}
        {levelUpFlash && (
          <div className="absolute inset-0 animate-ping bg-[oklch(0.8_0.2_140)] opacity-50" />
        )}
      </div>

      {/* XP text */}
      <span className="shrink-0 text-xs font-bold text-[oklch(0.7_0.15_140)]">
        {currentXp}/{nextLevelXp}
      </span>
    </div>
  );
}
