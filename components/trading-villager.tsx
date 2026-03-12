"use client";

import { useState, useEffect } from "react";
import { useData } from "@/lib/data-context";
import { playBlockPlace } from "@/lib/sounds";

const tips = [
  { text: "Add a growth record to level up!", emoji: "📏", needsData: "growth" },
  { text: "Record school reports for XP!", emoji: "📚", needsData: "school" },
  { text: "Save artworks to fill the gallery!", emoji: "🎨", needsData: "art" },
  { text: "Mark milestones to earn stars!", emoji: "⭐", needsData: "milestones" },
  { text: "Try switching biomes in settings!", emoji: "🌲", needsData: null },
  { text: "Add more kids to your world!", emoji: "👶", needsData: null },
  { text: "Keep logging to brew potions!", emoji: "🧪", needsData: null },
  { text: "Check the growth map for trends!", emoji: "🗺️", needsData: null },
];

export function TradingVillager() {
  const { data, selectedChildId, getChildData } = useData();
  const [visible, setVisible] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [showBubble, setShowBubble] = useState(false);
  const [bobPhase, setBobPhase] = useState(0);

  // Pick relevant tip
  useEffect(() => {
    const childData = selectedChildId ? getChildData(selectedChildId) : null;
    if (!childData) {
      setTipIndex(5); // "Add more kids" tip
      return;
    }

    // Find most relevant tip
    const relevantTips = tips.filter((t) => {
      if (t.needsData === "growth" && childData.growthRecords.length === 0) return true;
      if (t.needsData === "school" && childData.schoolReports.length === 0) return true;
      if (t.needsData === "art" && childData.artworks.length === 0) return true;
      if (t.needsData === "milestones" && childData.milestones.length === 0) return true;
      if (t.needsData === null) return true;
      return false;
    });

    const idx = tips.indexOf(relevantTips[Math.floor(Math.random() * relevantTips.length)]);
    setTipIndex(idx >= 0 ? idx : 0);
  }, [selectedChildId, data]);

  // Show villager periodically
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 10000);
    return () => clearTimeout(timer);
  }, []);

  // Bob animation
  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => {
      setBobPhase((p) => (p + 1) % 4);
    }, 500);
    return () => clearInterval(interval);
  }, [visible]);

  if (!visible || data.children.length === 0) return null;

  const tip = tips[tipIndex];

  return (
    <div
      className="fixed bottom-24 right-3 z-30 animate-slide-up"
      style={{ imageRendering: "pixelated" }}
    >
      {/* Speech bubble */}
      {showBubble && (
        <div
          className="absolute bottom-full right-0 mb-2 w-52 border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-3 animate-bounce-in"
          style={{
            boxShadow: "inset -3px -3px 0 rgba(0,0,0,0.3), inset 3px 3px 0 rgba(255,255,255,0.15)",
          }}
        >
          <p className="text-sm font-bold text-[oklch(0.98_0_0)] uppercase leading-tight">
            <span className="text-lg mr-1">{tip.emoji}</span>
            {tip.text}
          </p>
          <button
            onClick={() => setShowBubble(false)}
            className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center border-2 border-[oklch(0.3_0.04_55)] bg-[oklch(0.55_0.22_25)] text-[10px] font-bold text-[oklch(0.98_0_0)]"
          >
            ×
          </button>
          {/* Arrow */}
          <div
            className="absolute -bottom-3 right-6 h-0 w-0"
            style={{
              borderLeft: "6px solid transparent",
              borderRight: "6px solid transparent",
              borderTop: "6px solid oklch(0.3 0.04 55)",
            }}
          />
        </div>
      )}

      {/* Villager body */}
      <button
        onClick={() => {
          playBlockPlace();
          setShowBubble(!showBubble);
          if (!showBubble) {
            // Pick a new tip each time
            const newIdx = (tipIndex + 1) % tips.length;
            setTipIndex(newIdx);
          }
        }}
        className="relative flex flex-col items-center transition-transform"
        style={{
          transform: `translateY(${bobPhase % 2 === 0 ? 0 : -3}px)`,
        }}
      >
        {/* Head */}
        <div className="relative h-10 w-10 bg-[oklch(0.65_0.08_80)] border-2 border-[oklch(0.4_0.06_55)]">
          {/* Eyes */}
          <div className="absolute left-1.5 top-3 h-2 w-2 bg-[oklch(0.3_0.04_55)]" />
          <div className="absolute right-1.5 top-3 h-2 w-2 bg-[oklch(0.3_0.04_55)]" />
          {/* Nose */}
          <div className="absolute left-1/2 top-5 h-2.5 w-1.5 -translate-x-1/2 bg-[oklch(0.55_0.08_70)]" />
          {/* Unibrow */}
          <div className="absolute left-1 top-2 right-1 h-1 bg-[oklch(0.4_0.06_55)]" />
          {/* Hood top */}
          <div className="absolute -left-0.5 -top-1 right-[-2px] h-3 bg-[oklch(0.5_0.08_55)] border-t-2 border-x-2 border-[oklch(0.4_0.06_55)]" />
        </div>
        {/* Body - robe */}
        <div className="h-8 w-10 bg-[oklch(0.5_0.08_55)] border-2 border-t-0 border-[oklch(0.4_0.06_55)]">
          {/* Robe fold lines */}
          <div className="mx-auto mt-1 h-full w-0.5 bg-[oklch(0.4_0.06_55)]" />
        </div>
        {/* Arms crossed */}
        <div className="absolute top-10 -left-1 h-3 w-3 bg-[oklch(0.55_0.08_55)] border-2 border-[oklch(0.4_0.06_55)]" />
        <div className="absolute top-10 -right-1 h-3 w-3 bg-[oklch(0.55_0.08_55)] border-2 border-[oklch(0.4_0.06_55)]" />

        {/* Notification dot */}
        {!showBubble && (
          <div className="absolute -top-1 -right-1 h-3 w-3 bg-[oklch(0.55_0.18_140)] border border-[oklch(0.4_0.14_140)] animate-pulse" />
        )}
      </button>
    </div>
  );
}
