"use client";

import { useState, useEffect, useRef } from "react";

type WeatherType = "clear" | "rain" | "thunder" | "snow";

// Uses free Open-Meteo API (no key needed)
async function fetchWeather(): Promise<WeatherType> {
  try {
    // Get user location
    const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
    });

    const { latitude, longitude } = pos.coords;
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=weather_code`
    );
    const data = await res.json();
    const code = data.current?.weather_code ?? 0;

    // WMO weather codes
    if (code >= 95) return "thunder"; // Thunderstorm
    if (code >= 71) return "snow"; // Snow
    if (code >= 51) return "rain"; // Rain/drizzle
    if (code >= 45) return "rain"; // Fog → treat as rain for mood
    return "clear";
  } catch {
    // Random fallback for fun (mostly clear)
    const r = Math.random();
    if (r < 0.15) return "rain";
    if (r < 0.05) return "thunder";
    return "clear";
  }
}

function playThunder() {
  if (typeof window === "undefined") return;
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  // Low rumble
  const bufferSize = ctx.sampleRate * 1.5;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const t = i / ctx.sampleRate;
    // Noise burst that decays
    data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 3) * 0.3;
    // Add low frequency rumble
    data[i] += Math.sin(t * 40 * Math.PI) * Math.exp(-t * 2) * 0.15;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 200;
  const gain = ctx.createGain();
  gain.gain.value = 0.4;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

export function WeatherSystem() {
  const [weather, setWeather] = useState<WeatherType>("clear");
  const [drops, setDrops] = useState<{ id: number; x: number; delay: number; speed: number; size: number }[]>([]);
  const [flash, setFlash] = useState(false);
  const thunderTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchWeather().then(setWeather);
    // Refresh every 30 min
    const interval = setInterval(() => fetchWeather().then(setWeather), 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Generate rain/snow drops
  useEffect(() => {
    if (weather === "clear") {
      setDrops([]);
      return;
    }

    const count = weather === "thunder" ? 50 : weather === "rain" ? 30 : 25;
    setDrops(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 2,
        speed: weather === "snow" ? 3 + Math.random() * 4 : 0.5 + Math.random() * 0.5,
        size: weather === "snow" ? 3 + Math.random() * 4 : 2,
      }))
    );
  }, [weather]);

  // Thunder effects
  useEffect(() => {
    if (weather !== "thunder") return;

    const doThunder = () => {
      setFlash(true);
      playThunder();
      setTimeout(() => setFlash(false), 150);
      thunderTimer.current = setTimeout(doThunder, 8000 + Math.random() * 15000);
    };

    thunderTimer.current = setTimeout(doThunder, 3000);
    return () => {
      if (thunderTimer.current) clearTimeout(thunderTimer.current);
    };
  }, [weather]);

  if (weather === "clear") return null;

  const isSnow = weather === "snow";

  return (
    <div className="pointer-events-none fixed inset-0 z-[25]">
      {/* Lightning flash */}
      {flash && (
        <div className="absolute inset-0 bg-[oklch(0.95_0_0)] opacity-30 z-10" />
      )}

      {/* Rain/snow overlay tint */}
      <div
        className="absolute inset-0"
        style={{
          background: weather === "thunder"
            ? "oklch(0.2 0.02 250 / 0.2)"
            : weather === "rain"
            ? "oklch(0.4 0.02 230 / 0.1)"
            : "transparent",
        }}
      />

      {/* Drops/flakes */}
      {drops.map((drop) => (
        <div
          key={drop.id}
          className="absolute"
          style={{
            left: `${drop.x}%`,
            top: "-10px",
            width: drop.size,
            height: isSnow ? drop.size : drop.size * 6,
            background: isSnow
              ? "oklch(0.95 0 0 / 0.8)"
              : "linear-gradient(180deg, transparent, oklch(0.7 0.05 220 / 0.6))",
            borderRadius: isSnow ? "50%" : "0",
            animation: `${isSnow ? "snowfall" : "rainfall"} ${drop.speed}s linear infinite`,
            animationDelay: `${drop.delay}s`,
          }}
        />
      ))}

      {/* Weather badge */}
      <div
        className="absolute left-3 top-20 flex items-center gap-1 border-2 border-[oklch(0.3_0.04_55)] bg-[oklch(0.4_0.06_55)] px-2 py-1 opacity-60"
        style={{ imageRendering: "pixelated" }}
      >
        <span className="text-sm">
          {weather === "thunder" ? "⛈️" : weather === "rain" ? "🌧️" : "❄️"}
        </span>
        <span className="text-[10px] font-bold text-[oklch(0.8_0_0)] uppercase">
          {weather}
        </span>
      </div>

      <style jsx>{`
        @keyframes rainfall {
          0% { transform: translateY(-10px); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(100vh); opacity: 0; }
        }
        @keyframes snowfall {
          0% { transform: translateY(-10px) rotate(0deg); opacity: 0; }
          10% { opacity: 0.8; }
          50% { transform: translateY(50vh) translateX(20px) rotate(180deg); }
          90% { opacity: 0.6; }
          100% { transform: translateY(100vh) translateX(-10px) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
