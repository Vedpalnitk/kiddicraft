"use client";

import { useState, useCallback } from "react";
import { X } from "lucide-react";
import { playBlockBreak, playBlockPlace } from "@/lib/sounds";
import { ConfirmDialog } from "./confirm-dialog";

interface BlockBreakDeleteProps {
  onDelete: () => void;
  size?: "sm" | "md";
  confirmFirst?: boolean;
}

export function BlockBreakDelete({ onDelete, size = "md", confirmFirst = true }: BlockBreakDeleteProps) {
  const [stage, setStage] = useState(0); // 0-4 crack stages
  const [breaking, setBreaking] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const timerRef = useState<NodeJS.Timeout | null>(null);

  const doDelete = useCallback(() => {
    setStage(4);
    setBreaking(true);
    playBlockBreak();
    setTimeout(() => {
      onDelete();
      setStage(0);
      setBreaking(false);
    }, 400);
  }, [onDelete]);

  const handleClick = useCallback(() => {
    if (breaking) return;

    const next = stage + 1;
    playBlockPlace();

    if (next >= 4) {
      if (confirmFirst) {
        setShowConfirm(true);
        setStage(0);
      } else {
        doDelete();
      }
    } else {
      setStage(next);
      // Reset if user stops clicking
      if (timerRef[0]) clearTimeout(timerRef[0]);
      timerRef[0] = setTimeout(() => setStage(0), 2000);
    }
  }, [stage, breaking, onDelete, timerRef, confirmFirst, doDelete]);

  const iconSize = size === "sm" ? "h-3 w-3" : "h-4 w-4";
  const padding = size === "sm" ? "p-1.5" : "p-2";

  const crackOverlays = [
    null,
    "linear-gradient(45deg, transparent 40%, oklch(0.2 0 0 / 0.3) 40%, oklch(0.2 0 0 / 0.3) 42%, transparent 42%, transparent 58%, oklch(0.2 0 0 / 0.3) 58%, oklch(0.2 0 0 / 0.3) 60%, transparent 60%)",
    "linear-gradient(45deg, transparent 30%, oklch(0.15 0 0 / 0.4) 30%, oklch(0.15 0 0 / 0.4) 32%, transparent 32%), linear-gradient(-45deg, transparent 45%, oklch(0.15 0 0 / 0.4) 45%, oklch(0.15 0 0 / 0.4) 47%, transparent 47%)",
    "linear-gradient(45deg, transparent 20%, oklch(0.1 0 0 / 0.5) 20%, oklch(0.1 0 0 / 0.5) 23%, transparent 23%), linear-gradient(-45deg, transparent 35%, oklch(0.1 0 0 / 0.5) 35%, oklch(0.1 0 0 / 0.5) 38%, transparent 38%), linear-gradient(90deg, transparent 60%, oklch(0.1 0 0 / 0.5) 60%, oklch(0.1 0 0 / 0.5) 63%, transparent 63%)",
    "linear-gradient(45deg, oklch(0.1 0 0 / 0.3) 10%, transparent 10%, transparent 20%, oklch(0.1 0 0 / 0.4) 20%, oklch(0.1 0 0 / 0.4) 24%, transparent 24%), linear-gradient(-45deg, oklch(0.1 0 0 / 0.3) 15%, transparent 15%, transparent 40%, oklch(0.1 0 0 / 0.5) 40%, oklch(0.1 0 0 / 0.5) 44%, transparent 44%), linear-gradient(0deg, oklch(0.1 0 0 / 0.4) 5%, transparent 5%, transparent 70%, oklch(0.1 0 0 / 0.4) 70%, oklch(0.1 0 0 / 0.4) 74%, transparent 74%)",
  ];

  return (
    <>
      <button
        onClick={handleClick}
        className={`relative overflow-hidden border-4 border-[oklch(0.4_0.2_25)] bg-[oklch(0.55_0.22_25)] ${padding} hover:bg-[oklch(0.6_0.22_25)] transition-all ${
          breaking ? "animate-block-shatter scale-0 opacity-0" : ""
        } ${stage > 0 ? "animate-mining-shake" : ""}`}
        style={{ imageRendering: "pixelated" }}
        title={stage === 0 ? "Click 4 times to delete" : `${4 - stage} more clicks to break`}
      >
        <X className={`${iconSize} text-[oklch(0.98_0_0)] relative z-10`} />
        {stage > 0 && stage < 5 && (
          <div
            className="absolute inset-0 z-20 pointer-events-none"
            style={{
              background: crackOverlays[stage] || undefined,
              imageRendering: "pixelated",
            }}
          />
        )}
        {stage > 0 && !breaking && (
          <div
            className="absolute bottom-0 left-0 h-1 bg-[oklch(0.98_0_0)] transition-all duration-150"
            style={{ width: `${(stage / 4) * 100}%` }}
          />
        )}
      </button>

      <ConfirmDialog
        open={showConfirm}
        onConfirm={() => {
          setShowConfirm(false);
          doDelete();
        }}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  );
}

// Particles that fly out when block breaks
export function BreakParticles({ active, color = "oklch(0.55 0.22 25)" }: { active: boolean; color?: string }) {
  if (!active) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-30">
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            width: 4,
            height: 4,
            background: color,
            left: "50%",
            top: "50%",
            animation: `block-particle-${i % 3} 0.4s ease-out forwards`,
            animationDelay: `${i * 0.03}s`,
          }}
        />
      ))}
      <style jsx>{`
        @keyframes block-particle-0 {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(-15px, -20px) scale(0.3); opacity: 0; }
        }
        @keyframes block-particle-1 {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(15px, -18px) scale(0.3); opacity: 0; }
        }
        @keyframes block-particle-2 {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(8px, 15px) scale(0.3); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
