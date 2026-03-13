"use client";

import { Share2 } from "lucide-react";
import { CartoonButton } from "./cartoon-card";

interface ShareButtonProps {
  title: string;
  text?: string;
  imageUrl?: string;
  className?: string;
}

export function ShareButton({ title, text, imageUrl, className }: ShareButtonProps) {
  const handleShare = async () => {
    const shareData: ShareData = {
      title,
      text: text || title,
    };

    // If there's an image, try to share it as a file
    if (imageUrl) {
      try {
        const fullUrl = imageUrl.startsWith("/api") ? `http://localhost:6001${imageUrl}` : imageUrl;
        const res = await fetch(fullUrl);
        const blob = await res.blob();
        const file = new File([blob], `${title.replace(/\s+/g, "-")}.png`, { type: blob.type });
        if (navigator.canShare?.({ files: [file] })) {
          shareData.files = [file];
        }
      } catch {
        // Fall through to text share
      }
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err: any) {
        if (err.name === "AbortError") return;
      }
    }

    // Clipboard fallback
    try {
      await navigator.clipboard.writeText(text || title);
      alert("Copied to clipboard!");
    } catch {
      // Last resort
      const ta = document.createElement("textarea");
      ta.value = text || title;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      alert("Copied to clipboard!");
    }
  };

  return (
    <CartoonButton
      color="diamond"
      onClick={handleShare}
      className={className}
    >
      <span className="flex items-center gap-2">
        <Share2 className="h-4 w-4" />
        Share
      </span>
    </CartoonButton>
  );
}

// Generate a card image via Canvas for milestones
export async function generateMilestoneCard(
  title: string,
  date: string,
  category: string
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Background
  ctx.fillStyle = "#4a3728";
  ctx.fillRect(0, 0, 600, 400);

  // Inner panel
  ctx.fillStyle = "#6b5240";
  ctx.fillRect(20, 20, 560, 360);

  // Border
  ctx.strokeStyle = "#2d1f14";
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 560, 360);

  // Star
  ctx.fillStyle = "#ffd700";
  ctx.font = "60px serif";
  ctx.textAlign = "center";
  ctx.fillText("★", 300, 100);

  // Title
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px monospace";
  ctx.fillText(title, 300, 180, 500);

  // Category
  ctx.fillStyle = "#ccccaa";
  ctx.font = "20px monospace";
  ctx.fillText(category.toUpperCase(), 300, 230);

  // Date
  ctx.fillStyle = "#aaaaaa";
  ctx.font = "18px monospace";
  ctx.fillText(date, 300, 280);

  // Branding
  ctx.fillStyle = "#888866";
  ctx.font = "14px monospace";
  ctx.fillText("KiddiCraft", 300, 350);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

export function ShareMilestoneButton({
  title,
  date,
  category,
  className,
}: {
  title: string;
  date: string;
  category: string;
  className?: string;
}) {
  const handleShare = async () => {
    const text = `${title} - ${category} (${date}) | KiddiCraft`;

    // Try to generate and share image
    const blob = await generateMilestoneCard(title, date, category);
    if (blob && navigator.share) {
      const file = new File([blob], `milestone-${title.replace(/\s+/g, "-")}.png`, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ title, text, files: [file] });
          return;
        } catch (err: any) {
          if (err.name === "AbortError") return;
        }
      }
    }

    // Fallback to text share
    if (navigator.share) {
      try {
        await navigator.share({ title, text });
        return;
      } catch (err: any) {
        if (err.name === "AbortError") return;
      }
    }

    // Clipboard fallback
    try {
      await navigator.clipboard.writeText(text);
      alert("Copied to clipboard!");
    } catch {
      alert(text);
    }
  };

  return (
    <CartoonButton color="diamond" onClick={handleShare} className={className}>
      <span className="flex items-center gap-2">
        <Share2 className="h-4 w-4" />
        Share
      </span>
    </CartoonButton>
  );
}
