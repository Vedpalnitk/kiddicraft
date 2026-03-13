"use client";

import { useState, useEffect, useCallback } from "react";

type MobType = "pig" | "cow" | "chicken" | "sheep" | "bee";

interface Mob {
  id: number;
  type: MobType;
  y: number; // percentage from bottom
  direction: "left" | "right";
  speed: number; // pixels per frame
  x: number; // current pixel position
  bobPhase: number;
}

// Pixel art mobs using CSS divs
function PixelMob({ type, direction }: { type: MobType; direction: "left" | "right" }) {
  const flip = direction === "left" ? "scaleX(-1)" : "";

  switch (type) {
    case "pig":
      return (
        <div className="relative" style={{ width: 32, height: 24, transform: flip, imageRendering: "pixelated" }}>
          {/* Body */}
          <div className="absolute left-1 top-1 h-4 w-6 bg-[oklch(0.75_0.12_30)]" style={{ boxShadow: "inset -2px -2px 0 oklch(0.6 0.1 30)" }} />
          {/* Head */}
          <div className="absolute left-6 top-0 h-5 w-5 bg-[oklch(0.78_0.12_30)]" style={{ boxShadow: "inset -1px -1px 0 oklch(0.6 0.1 30)" }}>
            {/* Snout */}
            <div className="absolute bottom-0.5 left-0.5 h-2 w-3 bg-[oklch(0.72_0.14_25)]" />
            {/* Eye */}
            <div className="absolute left-2.5 top-1 h-1 w-1 bg-[oklch(0.15_0_0)]" />
          </div>
          {/* Legs */}
          <div className="absolute bottom-0 left-1.5 h-2 w-1.5 bg-[oklch(0.7_0.1_30)]" />
          <div className="absolute bottom-0 left-4 h-2 w-1.5 bg-[oklch(0.7_0.1_30)]" />
        </div>
      );

    case "cow":
      return (
        <div className="relative" style={{ width: 36, height: 28, transform: flip, imageRendering: "pixelated" }}>
          {/* Body */}
          <div className="absolute left-1 top-2 h-5 w-7 bg-[oklch(0.95_0_0)]">
            {/* Spots */}
            <div className="absolute left-1 top-1 h-2 w-2 bg-[oklch(0.3_0.04_55)]" />
            <div className="absolute right-1 bottom-1 h-1.5 w-2.5 bg-[oklch(0.3_0.04_55)]" />
          </div>
          {/* Head */}
          <div className="absolute left-7 top-0 h-6 w-5 bg-[oklch(0.9_0_0)]" style={{ boxShadow: "inset -1px -1px 0 oklch(0.7 0 0)" }}>
            {/* Horns */}
            <div className="absolute -top-1 left-0 h-1.5 w-1 bg-[oklch(0.65_0.05_70)]" />
            <div className="absolute -top-1 right-0 h-1.5 w-1 bg-[oklch(0.65_0.05_70)]" />
            {/* Eye */}
            <div className="absolute left-2.5 top-1.5 h-1 w-1 bg-[oklch(0.15_0_0)]" />
            {/* Nose */}
            <div className="absolute bottom-0.5 left-1 h-2 w-3 bg-[oklch(0.55_0.06_55)]" />
          </div>
          {/* Legs */}
          <div className="absolute bottom-0 left-1.5 h-2 w-1.5 bg-[oklch(0.85_0_0)]" />
          <div className="absolute bottom-0 left-5 h-2 w-1.5 bg-[oklch(0.85_0_0)]" />
        </div>
      );

    case "chicken":
      return (
        <div className="relative" style={{ width: 20, height: 20, transform: flip, imageRendering: "pixelated" }}>
          {/* Body */}
          <div className="absolute left-1 top-3 h-3.5 w-4 bg-[oklch(0.95_0_0)]" style={{ boxShadow: "inset -1px -1px 0 oklch(0.8 0 0)" }} />
          {/* Head */}
          <div className="absolute left-4 top-0 h-4 w-3 bg-[oklch(0.95_0_0)]">
            {/* Comb */}
            <div className="absolute -top-1 left-0.5 h-1.5 w-1.5 bg-[oklch(0.55_0.25_25)]" />
            {/* Eye */}
            <div className="absolute left-1.5 top-1 h-0.5 w-0.5 bg-[oklch(0.15_0_0)]" />
            {/* Beak */}
            <div className="absolute right-0 top-2 h-1 w-1.5 bg-[oklch(0.7_0.15_85)]" />
          </div>
          {/* Wattle */}
          <div className="absolute left-5 top-4 h-1 w-1 bg-[oklch(0.55_0.25_25)]" />
          {/* Legs */}
          <div className="absolute bottom-0 left-2 h-2 w-0.5 bg-[oklch(0.7_0.15_85)]" />
          <div className="absolute bottom-0 left-3.5 h-2 w-0.5 bg-[oklch(0.7_0.15_85)]" />
        </div>
      );

    case "sheep":
      return (
        <div className="relative" style={{ width: 32, height: 26, transform: flip, imageRendering: "pixelated" }}>
          {/* Wool body */}
          <div className="absolute left-0 top-1 h-5 w-7 rounded-sm bg-[oklch(0.92_0_0)]" style={{ boxShadow: "inset -2px -2px 0 oklch(0.8 0 0), inset 2px 2px 0 oklch(0.98 0 0)" }} />
          {/* Head */}
          <div className="absolute left-6 top-1 h-5 w-4 bg-[oklch(0.65_0.02_55)]" style={{ boxShadow: "inset -1px -1px 0 oklch(0.5 0.02 55)" }}>
            {/* Eye */}
            <div className="absolute left-2 top-1 h-1 w-1 bg-[oklch(0.15_0_0)]" />
          </div>
          {/* Legs */}
          <div className="absolute bottom-0 left-1 h-2.5 w-1.5 bg-[oklch(0.6_0.02_55)]" />
          <div className="absolute bottom-0 left-4 h-2.5 w-1.5 bg-[oklch(0.6_0.02_55)]" />
        </div>
      );

    case "bee":
      return (
        <div className="relative" style={{ width: 16, height: 14, transform: flip, imageRendering: "pixelated" }}>
          {/* Body */}
          <div className="absolute left-1 top-2 h-3 w-4 bg-[oklch(0.7_0.2_85)]">
            {/* Stripes */}
            <div className="absolute left-0 top-0 h-full w-1 bg-[oklch(0.2_0_0)]" />
            <div className="absolute left-2 top-0 h-full w-1 bg-[oklch(0.2_0_0)]" />
          </div>
          {/* Wings */}
          <div className="absolute left-1.5 top-0 h-2 w-2 bg-[oklch(0.9_0.05_200)] opacity-60" />
          {/* Eye */}
          <div className="absolute left-4 top-2.5 h-0.5 w-0.5 bg-[oklch(0.15_0_0)]" />
          {/* Stinger */}
          <div className="absolute left-0 top-3 h-0.5 w-1 bg-[oklch(0.2_0_0)]" />
        </div>
      );
  }
}

const mobTypes: MobType[] = ["pig", "cow", "chicken", "sheep", "bee"];
let mobIdCounter = 0;

export function MobSpawner() {
  const [mobs, setMobs] = useState<Mob[]>([]);

  const spawnMob = useCallback(() => {
    const direction = Math.random() > 0.5 ? "left" : "right";
    const type = mobTypes[Math.floor(Math.random() * mobTypes.length)];
    const mob: Mob = {
      id: mobIdCounter++,
      type,
      y: 8 + Math.random() * 15, // bottom 8-23%
      direction,
      speed: type === "chicken" ? 0.8 : type === "bee" ? 1.2 : 0.5,
      x: direction === "right" ? -40 : window.innerWidth + 40,
      bobPhase: Math.random() * Math.PI * 2,
    };
    setMobs((prev) => [...prev.slice(-4), mob]); // max 5 mobs on screen
  }, []);

  useEffect(() => {
    // Spawn a mob every 8-15 seconds
    const spawn = () => {
      spawnMob();
      const nextDelay = 8000 + Math.random() * 7000;
      return setTimeout(() => {
        timerId = spawn();
      }, nextDelay);
    };
    let timerId = spawn();
    return () => clearTimeout(timerId);
  }, [spawnMob]);

  useEffect(() => {
    let animFrame: number;
    const animate = () => {
      setMobs((prev) =>
        prev
          .map((mob) => ({
            ...mob,
            x: mob.direction === "right" ? mob.x + mob.speed : mob.x - mob.speed,
          }))
          .filter((mob) =>
            mob.direction === "right" ? mob.x < window.innerWidth + 60 : mob.x > -60
          )
      );
      animFrame = requestAnimationFrame(animate);
    };
    animFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrame);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      {mobs.map((mob) => {
        const bobY = Math.sin(Date.now() / 300 + mob.bobPhase) * (mob.type === "bee" ? 8 : 3);
        return (
          <div
            key={mob.id}
            className="absolute"
            style={{
              left: mob.x,
              bottom: `${mob.y}%`,
              transform: `translateY(${bobY}px)`,
              opacity: 0.7,
            }}
          >
            <PixelMob type={mob.type} direction={mob.direction} />
          </div>
        );
      })}
    </div>
  );
}
