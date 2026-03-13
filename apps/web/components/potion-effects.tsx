"use client";

import { useState, useEffect } from "react";
import { useData } from "@/lib/data-context";
import { differenceInDays, parseISO } from "date-fns";

interface Potion {
  name: string;
  level: string;
  color: string;
  glowColor: string;
  emoji: string;
  description: string;
  daysLeft: number;
}

function calculateStreaks(dates: string[]): { currentStreak: number; maxStreak: number } {
  if (dates.length === 0) return { currentStreak: 0, maxStreak: 0 };

  const sorted = [...dates]
    .map((d) => parseISO(d))
    .sort((a, b) => b.getTime() - a.getTime());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check if most recent entry is within 2 days (forgiving streak)
  const daysSinceLast = differenceInDays(today, sorted[0]);
  if (daysSinceLast > 2) return { currentStreak: 0, maxStreak: 0 };

  let currentStreak = 1;
  let maxStreak = 1;
  let tempStreak = 1;

  for (let i = 1; i < sorted.length; i++) {
    const diff = differenceInDays(sorted[i - 1], sorted[i]);
    if (diff <= 2) {
      // Within 2 days = streak continues (forgiving for kids)
      tempStreak++;
      if (i <= currentStreak) currentStreak = tempStreak;
    } else {
      maxStreak = Math.max(maxStreak, tempStreak);
      tempStreak = 1;
    }
  }
  maxStreak = Math.max(maxStreak, tempStreak);

  return { currentStreak, maxStreak };
}

function getPotions(
  growthDates: string[],
  schoolDates: string[],
  artDates: string[],
  milestoneDates: string[]
): Potion[] {
  const potions: Potion[] = [];
  const allDates = [...growthDates, ...schoolDates, ...artDates, ...milestoneDates];
  const { currentStreak: totalStreak } = calculateStreaks(allDates);
  const { currentStreak: growthStreak } = calculateStreaks(growthDates);
  const { currentStreak: schoolStreak } = calculateStreaks(schoolDates);
  const { currentStreak: artStreak } = calculateStreaks(artDates);

  if (totalStreak >= 3) {
    const level = totalStreak >= 14 ? "III" : totalStreak >= 7 ? "II" : "I";
    potions.push({
      name: "Speed",
      level,
      color: "oklch(0.6 0.15 220)",
      glowColor: "oklch(0.7 0.15 220 / 0.3)",
      emoji: "💨",
      description: `${totalStreak} day logging streak!`,
      daysLeft: Math.max(2 - differenceInDays(new Date(), parseISO(allDates.sort().reverse()[0])), 0),
    });
  }

  if (growthStreak >= 2) {
    potions.push({
      name: "Strength",
      level: growthStreak >= 6 ? "II" : "I",
      color: "oklch(0.5 0.2 25)",
      glowColor: "oklch(0.6 0.2 25 / 0.3)",
      emoji: "💪",
      description: `${growthStreak} growth records streak!`,
      daysLeft: Math.max(2 - differenceInDays(new Date(), parseISO(growthDates.sort().reverse()[0])), 0),
    });
  }

  if (schoolStreak >= 2) {
    potions.push({
      name: "Wisdom",
      level: schoolStreak >= 6 ? "II" : "I",
      color: "oklch(0.7 0.2 85)",
      glowColor: "oklch(0.7 0.18 85 / 0.3)",
      emoji: "📖",
      description: `${schoolStreak} school reports streak!`,
      daysLeft: Math.max(2 - differenceInDays(new Date(), parseISO(schoolDates.sort().reverse()[0])), 0),
    });
  }

  if (artStreak >= 2) {
    potions.push({
      name: "Creativity",
      level: artStreak >= 6 ? "II" : "I",
      color: "oklch(0.6 0.2 300)",
      glowColor: "oklch(0.7 0.2 300 / 0.3)",
      emoji: "✨",
      description: `${artStreak} art pieces streak!`,
      daysLeft: Math.max(2 - differenceInDays(new Date(), parseISO(artDates.sort().reverse()[0])), 0),
    });
  }

  // Diversity potion - using all categories
  const hasAll = growthDates.length > 0 && schoolDates.length > 0 && artDates.length > 0 && milestoneDates.length > 0;
  if (hasAll) {
    potions.push({
      name: "Luck",
      level: "I",
      color: "oklch(0.55 0.18 140)",
      glowColor: "oklch(0.65 0.18 140 / 0.3)",
      emoji: "🍀",
      description: "All categories tracked!",
      daysLeft: 99,
    });
  }

  return potions;
}

export function PotionEffects() {
  const { selectedChildId, getChildData, data } = useData();
  const [expanded, setExpanded] = useState(false);
  const [bubblePhase, setBubblePhase] = useState(0);

  const childData = selectedChildId ? getChildData(selectedChildId) : null;

  // Bubble animation
  useEffect(() => {
    const interval = setInterval(() => setBubblePhase((p) => (p + 1) % 8), 400);
    return () => clearInterval(interval);
  }, []);

  if (!childData || data.children.length === 0) return null;

  const potions = getPotions(
    childData.growthRecords.map((r) => r.date),
    childData.schoolReports.map((r) => r.date),
    childData.artworks.map((a) => a.date),
    childData.milestones.map((m) => m.date)
  );

  if (potions.length === 0) return null;

  return (
    <div className="fixed left-3 bottom-24 z-30" style={{ imageRendering: "pixelated" }}>
      {/* Expanded potion list */}
      {expanded && (
        <div className="absolute bottom-full left-0 mb-2 w-56 animate-bounce-in">
          <div
            className="border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.06_55)] p-2"
            style={{
              boxShadow: "inset -3px -3px 0 rgba(0,0,0,0.3), inset 3px 3px 0 rgba(255,255,255,0.1)",
            }}
          >
            <p className="mb-2 text-xs font-bold text-[oklch(0.7_0.02_90)] uppercase tracking-wide">
              Active Potions
            </p>
            {potions.map((potion) => (
              <div
                key={potion.name}
                className="flex items-center gap-2 border-2 border-[oklch(0.25_0.02_55)] bg-[oklch(0.3_0.04_55)] p-2 mb-1"
              >
                <PotionBottle color={potion.color} size={20} phase={bubblePhase} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[oklch(0.98_0_0)] uppercase truncate">
                    {potion.emoji} {potion.name} {potion.level}
                  </p>
                  <p className="text-[10px] text-[oklch(0.7_0.02_90)]">{potion.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Collapsed - show potion bottles row */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.35_0.06_55)] px-2 py-1.5 transition-all hover:bg-[oklch(0.4_0.06_55)]"
        style={{
          boxShadow: "inset -2px -2px 0 rgba(0,0,0,0.3), inset 2px 2px 0 rgba(255,255,255,0.1)",
        }}
      >
        {potions.slice(0, 3).map((potion) => (
          <PotionBottle key={potion.name} color={potion.color} size={16} phase={bubblePhase} />
        ))}
        {potions.length > 3 && (
          <span className="text-[10px] font-bold text-[oklch(0.7_0.02_90)]">+{potions.length - 3}</span>
        )}
        <span className="text-[10px] font-bold text-[oklch(0.7_0.15_140)] ml-1">
          {potions.length}
        </span>
      </button>
    </div>
  );
}

function PotionBottle({ color, size, phase }: { color: string; size: number; phase: number }) {
  const bubbleY = 30 + (phase % 3) * 10;

  return (
    <svg width={size} height={size} viewBox="0 0 16 16" style={{ imageRendering: "pixelated" }}>
      {/* Bottle neck */}
      <rect x="6" y="1" width="4" height="3" fill="oklch(0.6 0.02 250)" />
      {/* Cork */}
      <rect x="6" y="0" width="4" height="2" fill="oklch(0.5 0.1 55)" />
      {/* Bottle body */}
      <rect x="3" y="4" width="10" height="10" rx="1" fill="oklch(0.3 0.02 250 / 0.5)" />
      {/* Liquid */}
      <rect x="4" y="6" width="8" height="7" fill={color} />
      {/* Bubble */}
      <rect x={6 + (phase % 2)} y={Math.floor(bubbleY / 10)} width="1" height="1" fill="oklch(0.9 0 0 / 0.5)" />
      {/* Shine */}
      <rect x="4" y="6" width="2" height="4" fill="oklch(0.9 0 0 / 0.15)" />
    </svg>
  );
}
