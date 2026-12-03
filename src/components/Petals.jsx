import React, { useMemo } from "react";

// زهور صغيرة بتنزل في الخلفية
export default function Petals({ count = 22 }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 10 + Math.random() * 14,
        delay: -Math.random() * 18,
        dur: 12 + Math.random() * 14,
        sway: 20 + Math.random() * 40,
        opacity: 0.25 + Math.random() * 0.4,
      })),
    [count]
  );
  return (
    <div className="petals" aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          style={{
            left: `${p.left}%`,
            fontSize: p.size,
            opacity: p.opacity,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            "--sway": `${p.sway}px`,
          }}
        >
          ✿
        </span>
      ))}
    </div>
  );
}
