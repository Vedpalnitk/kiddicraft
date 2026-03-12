"use client";

import { useEffect, useState } from "react";

export function TorchCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement;
      setIsHovering(
        target.tagName === "BUTTON" ||
        target.tagName === "A" ||
        target.closest("button") !== null ||
        target.closest("a") !== null ||
        target.closest("[role='button']") !== null ||
        window.getComputedStyle(target).cursor === "pointer"
      );
    };

    document.addEventListener("mousemove", handleMove);
    document.body.style.cursor = "none";

    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.body.style.cursor = "";
    };
  }, []);

  return (
    <>
      {/* Torch glow light */}
      <div
        className="pointer-events-none fixed z-[9999] transition-opacity duration-300"
        style={{
          left: pos.x,
          top: pos.y,
          width: isHovering ? 200 : 120,
          height: isHovering ? 200 : 120,
          transform: "translate(-50%, -50%)",
          background: `radial-gradient(circle, oklch(0.85 0.15 85 / ${isHovering ? 0.25 : 0.12}) 0%, oklch(0.7 0.12 50 / ${isHovering ? 0.1 : 0.05}) 40%, transparent 70%)`,
          transition: "width 0.2s, height 0.2s",
        }}
      />

      {/* Pixelated torch cursor */}
      <div
        className="pointer-events-none fixed z-[10000]"
        style={{
          left: pos.x,
          top: pos.y,
          transform: "translate(-4px, -2px)",
          imageRendering: "pixelated",
        }}
      >
        {/* Flame */}
        <div
          className="absolute"
          style={{
            width: 6,
            height: 8,
            left: 1,
            top: -8,
            background: isHovering
              ? "oklch(0.85 0.2 85)"
              : "oklch(0.75 0.18 65)",
            boxShadow: isHovering
              ? "0 0 8px 3px oklch(0.8 0.15 70 / 0.6), 0 -2px 4px oklch(0.9 0.1 85 / 0.4)"
              : "0 0 4px 2px oklch(0.7 0.12 60 / 0.4)",
            animation: "torch-flicker 0.3s ease-in-out infinite alternate",
          }}
        />
        {/* Flame tip */}
        <div
          className="absolute"
          style={{
            width: 4,
            height: 4,
            left: 2,
            top: -12,
            background: "oklch(0.95 0.08 90)",
            animation: "torch-flicker 0.2s ease-in-out infinite alternate-reverse",
          }}
        />
        {/* Stick */}
        <div
          style={{
            width: 4,
            height: 14,
            marginLeft: 2,
            background: "linear-gradient(180deg, oklch(0.5 0.1 55), oklch(0.4 0.08 55))",
            boxShadow: "inset -1px 0 0 oklch(0.35 0.06 55), inset 1px 0 0 oklch(0.55 0.1 55)",
          }}
        />
        {/* Stick base */}
        <div
          style={{
            width: 4,
            height: 2,
            marginLeft: 2,
            background: "oklch(0.35 0.06 55)",
          }}
        />
      </div>

      <style jsx>{`
        @keyframes torch-flicker {
          0% { opacity: 0.8; transform: scaleY(1) scaleX(1); }
          50% { opacity: 1; transform: scaleY(1.15) scaleX(0.9); }
          100% { opacity: 0.9; transform: scaleY(0.95) scaleX(1.05); }
        }
      `}</style>
    </>
  );
}
