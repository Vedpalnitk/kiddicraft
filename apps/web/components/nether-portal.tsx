"use client";

import { useEffect, useState } from "react";

export function NetherPortal({ active }: { active: boolean }) {
  const [visible, setVisible] = useState(false);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; delay: number }[]>([]);

  useEffect(() => {
    if (active) {
      setVisible(true);
      // Generate portal particles
      setParticles(
        Array.from({ length: 20 }, (_, i) => ({
          id: i,
          x: 30 + Math.random() * 40,
          y: 20 + Math.random() * 60,
          size: 4 + Math.random() * 8,
          delay: Math.random() * 0.3,
        }))
      );
      setTimeout(() => setVisible(false), 600);
    }
  }, [active]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center">
      {/* Portal overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, oklch(0.3 0.2 300 / 0.7) 0%, oklch(0.15 0.15 280 / 0.4) 40%, transparent 70%)",
          animation: "portal-pulse 0.6s ease-out",
        }}
      />

      {/* Swirling particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: `oklch(${0.4 + Math.random() * 0.3} 0.25 ${280 + Math.random() * 40})`,
            animation: `portal-particle 0.6s ease-out forwards`,
            animationDelay: `${p.delay}s`,
            imageRendering: "pixelated",
          }}
        />
      ))}

      <style jsx>{`
        @keyframes portal-pulse {
          0% { opacity: 0; transform: scale(0.5); }
          40% { opacity: 1; transform: scale(1.1); }
          100% { opacity: 0; transform: scale(1.5); }
        }
        @keyframes portal-particle {
          0% { opacity: 1; transform: scale(1) rotate(0deg); }
          50% { opacity: 0.8; transform: scale(1.5) rotate(180deg); }
          100% { opacity: 0; transform: scale(0.3) rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
