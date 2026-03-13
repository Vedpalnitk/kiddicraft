"use client";

import { CartoonButton } from "./cartoon-card";

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title = "Mine this block?",
  message = "This action cannot be undone.",
  confirmLabel = "Mine It",
  cancelLabel = "Keep",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[oklch(0.1_0_0)]/70 p-4">
      <div
        className="w-full max-w-sm animate-bounce-in border-4 border-[oklch(0.3_0.04_55)] bg-[oklch(0.45_0.08_55)] p-6"
        style={{
          imageRendering: "pixelated",
          boxShadow:
            "inset -4px -4px 0 rgba(0,0,0,0.3), inset 4px 4px 0 rgba(255,255,255,0.15), 0 8px 0 oklch(0.3 0.04 55)",
        }}
      >
        <h2 className="text-2xl font-bold text-[oklch(0.98_0_0)] uppercase tracking-wide">
          {title}
        </h2>
        <p className="mt-2 text-base text-[oklch(0.8_0.02_90)]">{message}</p>
        <div className="mt-6 flex gap-3">
          <CartoonButton color="stone" onClick={onCancel} className="flex-1">
            {cancelLabel}
          </CartoonButton>
          <CartoonButton color="redstone" onClick={onConfirm} className="flex-1">
            {confirmLabel}
          </CartoonButton>
        </div>
      </div>
    </div>
  );
}
