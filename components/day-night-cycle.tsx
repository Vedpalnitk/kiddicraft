"use client";

import { useState, useEffect } from "react";

// Returns 0-1 representing position in day cycle (0 = midnight, 0.5 = noon)
function getDayProgress(): number {
  const now = new Date();
  return (now.getHours() * 60 + now.getMinutes()) / 1440;
}

// Interpolate sky color based on time of day
function getSkyColor(progress: number): string {
  // Night: 0-0.25 (midnight to 6am)
  // Sunrise: 0.25-0.33 (6am to 8am)
  // Day: 0.33-0.75 (8am to 6pm)
  // Sunset: 0.75-0.83 (6pm to 8pm)
  // Night: 0.83-1.0 (8pm to midnight)
  if (progress < 0.25 || progress > 0.875) {
    return "oklch(0.2 0.08 260)"; // deep night
  } else if (progress < 0.292) {
    // early dawn
    const t = (progress - 0.25) / 0.042;
    return `oklch(${0.2 + t * 0.25} ${0.08 + t * 0.1} ${260 - t * 200})`;
  } else if (progress < 0.333) {
    // sunrise
    const t = (progress - 0.292) / 0.042;
    return `oklch(${0.45 + t * 0.3} ${0.18 - t * 0.06} ${60 + t * 160})`;
  } else if (progress < 0.75) {
    return "oklch(0.75 0.12 220)"; // day sky
  } else if (progress < 0.792) {
    // sunset
    const t = (progress - 0.75) / 0.042;
    return `oklch(${0.75 - t * 0.2} ${0.12 + t * 0.08} ${220 - t * 180})`;
  } else if (progress < 0.875) {
    // dusk
    const t = (progress - 0.792) / 0.083;
    return `oklch(${0.55 - t * 0.35} ${0.2 - t * 0.12} ${40 + t * 220})`;
  }
  return "oklch(0.75 0.12 220)";
}

function getStarOpacity(progress: number): number {
  if (progress < 0.25 || progress > 0.833) return 0.8;
  if (progress < 0.333) return 0.8 - ((progress - 0.25) / 0.083) * 0.8;
  if (progress > 0.75) return ((progress - 0.75) / 0.083) * 0.8;
  return 0;
}

export function DayNightCycle() {
  const [progress, setProgress] = useState(getDayProgress);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(getDayProgress());
    }, 60000); // update every minute
    return () => clearInterval(interval);
  }, []);

  const skyColor = getSkyColor(progress);
  const starOpacity = getStarOpacity(progress);
  const isNight = progress < 0.25 || progress > 0.833;

  return (
    <>
      {/* Sky gradient overlay */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 transition-colors duration-[60000ms]"
        style={{ backgroundColor: skyColor }}
      />

      {/* Stars */}
      {starOpacity > 0 && (
        <div
          className="pointer-events-none fixed inset-0 -z-[5] overflow-hidden transition-opacity duration-[5000ms]"
          style={{ opacity: starOpacity }}
        >
          {Array.from({ length: 20 }, (_, i) => (
            <div
              key={i}
              className="absolute h-1 w-1 bg-[oklch(0.95_0.02_90)]"
              style={{
                left: `${(i * 37 + 13) % 100}%`,
                top: `${(i * 23 + 7) % 60}%`,
                animation: `twinkle ${2 + (i % 3)}s ease-in-out infinite`,
                animationDelay: `${(i * 0.4) % 3}s`,
                imageRendering: "pixelated",
              }}
            />
          ))}
        </div>
      )}

      {/* Moon */}
      {isNight && (
        <div
          className="pointer-events-none fixed right-[15%] top-[8%] -z-[4] h-10 w-10 border-2 border-[oklch(0.7_0.02_90)] bg-[oklch(0.9_0.02_90)]"
          style={{
            imageRendering: "pixelated",
            boxShadow: "0 0 20px oklch(0.9 0.02 90 / 0.4)",
          }}
        />
      )}

      {/* Sun (visible during day transitions) */}
      {!isNight && (progress < 0.333 || progress > 0.75) && (
        <div
          className="pointer-events-none fixed -z-[4] h-12 w-12 border-2 border-[oklch(0.6_0.2_85)] bg-[oklch(0.85_0.2_85)]"
          style={{
            left: progress < 0.5 ? `${20 + (progress - 0.25) * 200}%` : `${80 - (progress - 0.75) * 200}%`,
            top: `${15 - Math.abs(progress - 0.5) * 20}%`,
            imageRendering: "pixelated",
            boxShadow: "0 0 30px oklch(0.85 0.2 85 / 0.5)",
          }}
        />
      )}
    </>
  );
}
