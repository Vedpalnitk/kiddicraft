"use client";

import { useState, useRef, useCallback, ReactNode } from "react";
import { Pencil } from "lucide-react";
import { CartoonButton } from "./cartoon-card";
import { BlockBreakDelete } from "./block-break-delete";

interface SwipeableCardProps {
  children: ReactNode;
  onEdit: () => void;
  onDelete: () => void;
}

export function SwipeableCard({ children, onEdit, onDelete }: SwipeableCardProps) {
  const [offset, setOffset] = useState(0);
  const [swiped, setSwiped] = useState(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const swipingRef = useRef(false);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
    startYRef.current = e.touches[0].clientY;
    swipingRef.current = false;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    const dx = e.touches[0].clientX - startXRef.current;
    const dy = e.touches[0].clientY - startYRef.current;

    // Only swipe if horizontal movement dominates
    if (!swipingRef.current && Math.abs(dx) > 10) {
      if (Math.abs(dx) > Math.abs(dy)) {
        swipingRef.current = true;
      } else {
        return;
      }
    }

    if (!swipingRef.current) return;

    if (swiped) {
      // If already swiped open, allow swiping right to close
      const newOffset = Math.min(0, Math.max(-120, -120 + dx));
      setOffset(newOffset);
    } else {
      // Only allow left swipe
      const newOffset = Math.min(0, Math.max(-120, dx));
      setOffset(newOffset);
    }
  }, [swiped]);

  const handleTouchEnd = useCallback(() => {
    if (!swipingRef.current) return;
    // Snap open or closed
    if (offset < -50) {
      setOffset(-120);
      setSwiped(true);
    } else {
      setOffset(0);
      setSwiped(false);
    }
  }, [offset]);

  const close = () => {
    setOffset(0);
    setSwiped(false);
  };

  return (
    <div className="relative overflow-hidden">
      {/* Action panel behind */}
      <div className="absolute right-0 top-0 bottom-0 flex items-center gap-2 px-3"
        style={{ width: 120 }}
      >
        <button
          onClick={() => { close(); onEdit(); }}
          className="border-4 border-[oklch(0.5_0.1_200)] bg-[oklch(0.7_0.15_200)] p-2.5 hover:bg-[oklch(0.75_0.15_200)] transition-colors"
          style={{ imageRendering: "pixelated" }}
        >
          <Pencil className="h-5 w-5 text-[oklch(0.98_0_0)]" />
        </button>
        <BlockBreakDelete onDelete={() => { close(); onDelete(); }} />
      </div>

      {/* Main content - slides */}
      <div
        className="relative z-10 transition-transform duration-200 ease-out"
        style={{ transform: `translateX(${offset}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>
    </div>
  );
}
