"use client";

import React, { useMemo } from "react";

interface AnimatedNetworkProps {
  width?: string | number;
  height?: string | number;
  seed?: number;
}

export default function AnimatedNetwork({
  width = "100%",
  height = 420,
  seed,
}: AnimatedNetworkProps) {
  const curves = useMemo(() => {
    const rand = (function (s: number = seed ?? 12345) {
      let x = s;
      return function () {
        x ^= x << 13;
        x ^= x >>> 17;
        x ^= x << 5;
        return (x >>> 0) / 4294967295;
      };
    })(seed ?? 12345);

    const result: { id: string; d: string; stroke: string; duration: number }[] = [];

    const W = 600;
    const H = 500;

    // RED LINE
    const red = (() => {
      const x1 = 40;
      const y1 = 120 + rand() * 80;
      const x2 = W - 40;
      const y2 = 120 + rand() * 80;

      const cx1 = x1 + (rand() * W) / 2;
      const cy1 = y1 + (rand() - 0.5) * 400;
      const cx2 = x2 - (rand() * W) / 2;
      const cy2 = y2 + (rand() - 0.5) * 400;

      return {
        id: "curve-red",
        d: `M ${x1},${y1} C ${cx1},${cy1} ${cx2},${cy2} ${x2},${y2}`,
        stroke: "#EF4444",
        duration: 6 + rand() * 6,
        end: { x2, y2 },
      };
    })();
    result.push(red);

    // SUNSET ORANGE LINE
    result.push({
      id: "curve-orange",
      d: `M 120,40 C ${W / 3},${H / 3} ${(2 * W) / 3},${(2 * H) / 3} ${300 + rand() * 100},${H - 40}`,
      stroke: "#F97316",
      duration: 10 + rand() * 4,
    });

    // SIGNAL AMBER LINE
    result.push({
      id: "curve-yellow",
      d: `M ${red.end.x2 + 10},60 C ${W - 120},-20 ${W / 3 - 80},${H - 30} ${W / 2 - 60},${H + 60}`,
      stroke: "#FBBF24",
      duration: 8 + rand() * 5,
    });

    // TRANSIT BLUE LINE
    result.push({
      id: "curve-blue",
      d: `M 240,70 C 520,20 480,160 480,160 C 360,300 180,440 80,${H - 40}`,
      stroke: "#3B82F6",
      duration: 9 + rand() * 4,
    });

    return result;
  }, [seed]);

  return (
    <div
      className="flex items-center justify-center"
      style={{ width, height, overflow: "hidden" }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 600 500"
        preserveAspectRatio="xMidYMid meet"
        style={{ width: "100%", height: "100%" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle station node dots */}
        <g fill="#94a3b8" opacity="0.16">
          {Array.from({ length: 24 }).map((_, i) => (
            <circle
              key={`bg-${i}`}
              cx={30 + ((i * 89) % 540)}
              cy={30 + ((i * 67) % 440)}
              r={2 + (i % 2)}
            />
          ))}
        </g>

        {curves.map((c) => (
          <g key={c.id}>
            <path
              id={c.id}
              d={c.d}
              fill="none"
              stroke={c.stroke}
              strokeWidth={7}
              strokeOpacity={0.18}
              strokeLinecap="round"
            />

            <path
              d={c.d}
              fill="none"
              stroke={c.stroke}
              strokeWidth={2.5}
              strokeOpacity={0.92}
              strokeLinecap="round"
            />

            {Array.from({ length: 3 }).map((_, j) => {
              const offset = (j / 3) * (c.duration / 1.5);
              const r = 6 - j;
              return (
                <circle key={j} r={r} fill={c.stroke} filter="url(#glow)" opacity="0">
                  <animate
                    attributeName="opacity"
                    from="0"
                    to="1"
                    dur="0.3s"
                    begin={`${offset + 0.1}s`}
                    fill="freeze"
                  />
                  <animateMotion
                    dur={`${c.duration}s`}
                    repeatCount="indefinite"
                    begin={`${offset}s`}
                    rotate="auto"
                  >
                    <mpath href={`#${c.id}`} />
                  </animateMotion>
                </circle>
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
}
