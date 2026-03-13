"use client";

import { useState, useEffect } from "react";

type MascotMood = "happy" | "excited" | "thinking" | "sleeping";

interface MascotProps {
  mood?: MascotMood;
  size?: "sm" | "md" | "lg";
  message?: string;
}

export function Mascot({ mood = "happy", size = "md", message }: MascotProps) {
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const sizeClasses = {
    sm: "w-16 h-20",
    md: "w-24 h-28",
    lg: "w-32 h-36",
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`${sizeClasses[size]} relative animate-item-bounce`}
        style={{ imageRendering: "pixelated" }}
      >
        {/* Friendly Creeper */}
        <div className="absolute inset-0 flex flex-col">
          {/* Head */}
          <div className="relative mx-auto h-[55%] w-[75%] border-4 border-[oklch(0.3_0.12_140)] bg-[oklch(0.55_0.18_140)]">
            {/* Darker patches (creeper texture) */}
            <div className="absolute left-[10%] top-[10%] h-[20%] w-[25%] bg-[oklch(0.45_0.16_140)]" />
            <div className="absolute right-[10%] top-[15%] h-[15%] w-[20%] bg-[oklch(0.48_0.16_140)]" />
            <div className="absolute bottom-[15%] left-[30%] h-[15%] w-[25%] bg-[oklch(0.45_0.16_140)]" />

            {/* Eyes - the iconic creeper face */}
            <div className="absolute inset-x-[15%] top-[30%] flex justify-between">
              {/* Left eye - square */}
              <div
                className={`h-[22%] w-[28%] bg-[oklch(0.15_0_0)] ${blink ? "scale-y-[0.2]" : ""} transition-transform origin-center`}
              />
              {/* Right eye - square */}
              <div
                className={`h-[22%] w-[28%] bg-[oklch(0.15_0_0)] ${blink ? "scale-y-[0.2]" : ""} transition-transform origin-center`}
              />
            </div>

            {/* Mouth - creeper's frown turned into a smile for friendly version */}
            <div className="absolute bottom-[15%] left-1/2 -translate-x-1/2">
              {mood === "happy" || mood === "excited" ? (
                // Friendly smile - inverted creeper mouth
                <div className="relative">
                  <div className="h-1.5 w-4 bg-[oklch(0.15_0_0)]" />
                  <div className="mx-auto h-1.5 w-2 bg-[oklch(0.15_0_0)]" />
                </div>
              ) : (
                // Standard creeper mouth
                <div className="relative">
                  <div className="mx-auto h-1 w-2 bg-[oklch(0.15_0_0)]" />
                  <div className="h-1.5 w-4 bg-[oklch(0.15_0_0)]" />
                </div>
              )}
            </div>

            {/* Excited sparkles */}
            {mood === "excited" && (
              <>
                <div className="absolute -right-2 -top-2 h-2 w-2 bg-[oklch(0.9_0.18_90)]" />
                <div className="absolute -left-2 -top-1 h-1.5 w-1.5 bg-[oklch(0.9_0.18_90)]" />
              </>
            )}

            {/* Sleeping Z's */}
            {mood === "sleeping" && (
              <div className="absolute -right-4 -top-2 text-sm font-bold text-[oklch(0.7_0.15_200)]">
                Z z
              </div>
            )}

            {/* Thinking bubble */}
            {mood === "thinking" && (
              <div className="absolute -right-3 -top-3 h-3 w-3 rounded-full border-2 border-[oklch(0.7_0.15_200)] bg-transparent" />
            )}
          </div>

          {/* Body */}
          <div className="relative mx-auto h-[30%] w-[60%] border-4 border-[oklch(0.3_0.12_140)] bg-[oklch(0.5_0.16_140)]">
            {/* Body texture patches */}
            <div className="absolute left-[15%] top-[20%] h-[30%] w-[20%] bg-[oklch(0.42_0.14_140)]" />
            <div className="absolute right-[15%] bottom-[15%] h-[25%] w-[25%] bg-[oklch(0.42_0.14_140)]" />
          </div>

          {/* Feet - 4 little creeper feet */}
          <div className="mx-auto flex h-[15%] w-[70%] justify-between">
            <div className="w-[30%] border-4 border-[oklch(0.3_0.12_140)] bg-[oklch(0.45_0.15_140)]" />
            <div className="w-[30%] border-4 border-[oklch(0.3_0.12_140)] bg-[oklch(0.45_0.15_140)]" />
          </div>
        </div>
      </div>

      {/* Speech bubble - blocky style */}
      {message && (
        <div className="relative mt-2 border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.95_0_0)] px-4 py-2 animate-bounce-in">
          <div className="absolute -top-3 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-l-4 border-t-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.95_0_0)]" />
          <p className="relative z-10 text-lg font-bold uppercase text-[oklch(0.2_0_0)]">
            {message}
          </p>
        </div>
      )}
    </div>
  );
}
