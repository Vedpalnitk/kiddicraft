"use client";

import { ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { playBlockPlace } from "@/lib/sounds";

interface CartoonCardProps {
  children: ReactNode;
  className?: string;
  color?: "grass" | "dirt" | "stone" | "gold" | "diamond" | "redstone";
  onClick?: () => void;
  animated?: boolean;
}

const colorMap = {
  grass: {
    bg: "bg-[oklch(0.55_0.18_140)]",
    shadow: "shadow-[inset_-4px_-4px_0_oklch(0.4_0.14_140),inset_4px_4px_0_oklch(0.65_0.18_140),0_8px_0_oklch(0.35_0.1_140)]",
    border: "border-[oklch(0.35_0.1_140)]",
  },
  dirt: {
    bg: "bg-[oklch(0.45_0.08_55)]",
    shadow: "shadow-[inset_-4px_-4px_0_oklch(0.35_0.06_55),inset_4px_4px_0_oklch(0.55_0.08_55),0_8px_0_oklch(0.3_0.05_55)]",
    border: "border-[oklch(0.3_0.05_55)]",
  },
  stone: {
    bg: "bg-[oklch(0.5_0.02_250)]",
    shadow: "shadow-[inset_-4px_-4px_0_oklch(0.4_0.01_250),inset_4px_4px_0_oklch(0.6_0.02_250),0_8px_0_oklch(0.35_0.01_250)]",
    border: "border-[oklch(0.35_0.01_250)]",
  },
  gold: {
    bg: "bg-[oklch(0.7_0.2_85)]",
    shadow: "shadow-[inset_-4px_-4px_0_oklch(0.55_0.18_85),inset_4px_4px_0_oklch(0.8_0.2_85),0_8px_0_oklch(0.5_0.15_85)]",
    border: "border-[oklch(0.5_0.15_85)]",
  },
  diamond: {
    bg: "bg-[oklch(0.7_0.15_200)]",
    shadow: "shadow-[inset_-4px_-4px_0_oklch(0.55_0.12_200),inset_4px_4px_0_oklch(0.8_0.15_200),0_8px_0_oklch(0.5_0.1_200)]",
    border: "border-[oklch(0.5_0.1_200)]",
  },
  redstone: {
    bg: "bg-[oklch(0.55_0.22_25)]",
    shadow: "shadow-[inset_-4px_-4px_0_oklch(0.4_0.2_25),inset_4px_4px_0_oklch(0.65_0.22_25),0_8px_0_oklch(0.35_0.18_25)]",
    border: "border-[oklch(0.35_0.18_25)]",
  },
};

export function CartoonCard({
  children,
  className,
  color = "dirt",
  onClick,
  animated = true,
}: CartoonCardProps) {
  const [isPressed, setIsPressed] = useState(false);
  const colors = colorMap[color];

  return (
    <div
      onClick={() => { if (onClick) { playBlockPlace(); onClick(); } }}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      className={cn(
        "rounded-sm border-4 p-4 transition-all duration-150 text-[oklch(0.98_0_0)]",
        colors.bg,
        colors.shadow,
        colors.border,
        animated && [
          "cursor-pointer",
          "hover:-translate-y-1",
          "active:translate-y-0.5",
        ],
        isPressed && "translate-y-0.5",
        className
      )}
      style={{ imageRendering: 'pixelated' }}
    >
      {children}
    </div>
  );
}

export function CartoonButton({
  children,
  className,
  color = "grass",
  onClick,
  disabled,
  type = "button",
}: {
  children: ReactNode;
  className?: string;
  color?: "grass" | "dirt" | "stone" | "gold" | "diamond" | "redstone";
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}) {
  const colors = colorMap[color];

  return (
    <button
      type={type}
      onClick={() => { if (onClick) { playBlockPlace(); onClick(); } }}
      disabled={disabled}
      className={cn(
        "rounded-sm border-4 px-6 py-3 font-bold text-[oklch(0.98_0_0)] transition-all duration-150 uppercase tracking-wider text-lg",
        "min-h-[52px] min-w-[52px]",
        colors.bg,
        colors.shadow,
        colors.border,
        !disabled && [
          "hover:-translate-y-1",
          "active:translate-y-0.5",
        ],
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
      style={{ imageRendering: 'pixelated' }}
    >
      {children}
    </button>
  );
}
