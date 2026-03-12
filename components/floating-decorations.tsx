"use client";

import { useEffect, useState } from "react";

interface FloatingItem {
  id: number;
  type: keyof typeof oreColors;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

const oreColors = {
  diamond: "bg-[oklch(0.7_0.15_200)]",
  gold: "bg-[oklch(0.7_0.2_85)]",
  emerald: "bg-[oklch(0.6_0.2_150)]",
  redstone: "bg-[oklch(0.55_0.22_25)]",
  coal: "bg-[oklch(0.2_0_0)]",
  iron: "bg-[oklch(0.75_0.02_60)]",
  lapis: "bg-[oklch(0.35_0.18_260)]",
  copper: "bg-[oklch(0.6_0.15_55)]",
  amethyst: "bg-[oklch(0.5_0.2_300)]",
};

const oreTypes: (keyof typeof oreColors)[] = [
  "diamond", "gold", "emerald", "redstone", "coal", "iron", "lapis", "copper", "amethyst",
];

// Pixel block component
function PixelBlock({ type, size }: { type: keyof typeof oreColors; size: number }) {
  // Amethyst gets a crystal shape (rotated square)
  const isAmethyst = type === "amethyst";
  return (
    <div
      className={`${oreColors[type]} border-2 border-[oklch(0.3_0.04_55)]`}
      style={{
        width: size,
        height: size,
        imageRendering: "pixelated",
        boxShadow:
          "inset -2px -2px 0 rgba(0,0,0,0.3), inset 2px 2px 0 rgba(255,255,255,0.2)",
        transform: isAmethyst ? "rotate(45deg)" : undefined,
      }}
    />
  );
}

export function FloatingDecorations() {
  const [items, setItems] = useState<FloatingItem[]>([]);

  useEffect(() => {
    const newItems: FloatingItem[] = Array.from({ length: 14 }, (_, i) => ({
      id: i,
      type: oreTypes[Math.floor(Math.random() * oreTypes.length)],
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 12 + Math.random() * 12,
      delay: Math.random() * 5,
      duration: 3 + Math.random() * 4,
    }));
    setItems(newItems);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      {items.map((item) => (
        <div
          key={item.id}
          className="absolute opacity-40"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            animation: `item-bounce ${item.duration}s ease-in-out infinite`,
            animationDelay: `${item.delay}s`,
          }}
        >
          <PixelBlock type={item.type} size={item.size} />
        </div>
      ))}
    </div>
  );
}

export function Confetti({ trigger }: { trigger: boolean }) {
  const [particles, setParticles] = useState<
    { id: number; x: number; type: keyof typeof oreColors; delay: number }[]
  >([]);

  useEffect(() => {
    if (trigger) {
      const newParticles = Array.from({ length: 25 }, (_, i) => ({
        id: i,
        x: 10 + Math.random() * 80,
        type: oreTypes[Math.floor(Math.random() * oreTypes.length)],
        delay: Math.random() * 0.5,
      }));
      setParticles(newParticles);
      setTimeout(() => setParticles([]), 3000);
    }
  }, [trigger]);

  if (particles.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className={`absolute h-4 w-4 ${oreColors[p.type]} border-2 border-[oklch(0.3_0.04_55)]`}
          style={{
            left: `${p.x}%`,
            top: "-20px",
            animation: `confetti-fall 2.5s ease-out forwards`,
            animationDelay: `${p.delay}s`,
            imageRendering: "pixelated",
          }}
        />
      ))}
      <style jsx>{`
        @keyframes confetti-fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

export function StarBurst({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="absolute h-3 w-3 bg-[oklch(0.7_0.2_85)] border-2 border-[oklch(0.5_0.15_85)] animate-ping"
          style={{
            transform: `rotate(${i * 45}deg) translateY(-30px)`,
            animationDelay: `${i * 0.1}s`,
            animationDuration: "1s",
            imageRendering: "pixelated",
          }}
        />
      ))}
    </div>
  );
}
