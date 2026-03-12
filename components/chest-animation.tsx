"use client";

import { useEffect, useState } from "react";
import { playBlockPlace } from "@/lib/sounds";

export function ChestAnimation({ trigger }: { trigger: boolean }) {
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "items" | "done">("done");
  const [items, setItems] = useState<{ id: number; x: number; emoji: string; delay: number }[]>([]);

  useEffect(() => {
    if (trigger) {
      setPhase("closed");
      playBlockPlace();

      setTimeout(() => setPhase("opening"), 200);
      setTimeout(() => {
        setPhase("open");
        // Spawn items flying out
        const emojis = ["⭐", "📏", "📚", "🎨", "🏆", "💎", "🌟", "📖"];
        setItems(
          Array.from({ length: 6 }, (_, i) => ({
            id: i,
            x: 30 + Math.random() * 40,
            emoji: emojis[Math.floor(Math.random() * emojis.length)],
            delay: i * 0.08,
          }))
        );
      }, 500);
      setTimeout(() => setPhase("items"), 600);
      setTimeout(() => setPhase("done"), 2000);
    }
  }, [trigger]);

  if (phase === "done") return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center">
      {/* Chest */}
      <div
        className="relative"
        style={{
          width: 80,
          height: 72,
          imageRendering: "pixelated",
          animation: phase === "closed" ? "chest-appear 0.3s ease-out" : undefined,
        }}
      >
        {/* Chest lid */}
        <div
          className="absolute inset-x-0 top-0 z-10 border-4 border-[oklch(0.3_0.06_55)] bg-[oklch(0.5_0.1_55)]"
          style={{
            height: 28,
            transformOrigin: "bottom center",
            transform: phase === "opening" || phase === "open" || phase === "items"
              ? "perspective(200px) rotateX(-110deg)"
              : "perspective(200px) rotateX(0deg)",
            transition: "transform 0.3s ease-out",
            boxShadow: "inset -3px -3px 0 oklch(0.35 0.08 55), inset 3px 3px 0 oklch(0.6 0.1 55)",
          }}
        >
          {/* Lid latch */}
          <div className="absolute bottom-1 left-1/2 h-2 w-4 -translate-x-1/2 bg-[oklch(0.7_0.15_85)]" />
        </div>

        {/* Chest body */}
        <div
          className="absolute inset-x-0 bottom-0 border-4 border-[oklch(0.3_0.06_55)] bg-[oklch(0.45_0.1_55)]"
          style={{
            height: 48,
            boxShadow: "inset -4px -4px 0 oklch(0.3 0.06 55), inset 4px 4px 0 oklch(0.55 0.1 55)",
          }}
        >
          {/* Latch on body */}
          <div className="absolute left-1/2 top-0 h-3 w-4 -translate-x-1/2 bg-[oklch(0.65_0.12_85)]" />
          {/* Keyhole */}
          <div className="absolute left-1/2 top-2 h-1.5 w-1.5 -translate-x-1/2 bg-[oklch(0.3_0.06_55)]" />
        </div>
      </div>

      {/* Flying items */}
      {(phase === "open" || phase === "items") &&
        items.map((item) => (
          <div
            key={item.id}
            className="absolute text-2xl"
            style={{
              left: `${item.x}%`,
              top: "50%",
              animation: `chest-item-fly 1.2s ease-out forwards`,
              animationDelay: `${item.delay}s`,
            }}
          >
            {item.emoji}
          </div>
        ))}

      <style jsx>{`
        @keyframes chest-appear {
          0% { transform: scale(0) rotate(-10deg); opacity: 0; }
          60% { transform: scale(1.1) rotate(3deg); }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes chest-item-fly {
          0% { transform: translateY(0) scale(0.5); opacity: 0; }
          20% { opacity: 1; transform: translateY(-40px) scale(1.2); }
          60% { transform: translateY(-120px) scale(1); opacity: 0.8; }
          100% { transform: translateY(-200px) scale(0.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
