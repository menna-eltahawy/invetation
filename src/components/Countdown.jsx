import React, { useEffect, useState } from "react";

function diff(target) {
  const ms = new Date(target).getTime() - Date.now();
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

export default function Countdown({ target, t }) {
  const [left, setLeft] = useState(() => diff(target));
  useEffect(() => {
    const id = setInterval(() => setLeft(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!left) return <p className="today">{t.itsToday}</p>;

  const cells = [
    [left.d, t.days],
    [left.h, t.hours],
    [left.m, t.minutes],
    [left.s, t.seconds],
  ];
  return (
    <div className="countdown" dir="ltr">
      {cells.map(([n, label], i) => (
        <div className="cd-cell" key={i}>
          <span className="cd-num">{String(n).padStart(2, "0")}</span>
          <span className="cd-label">{label}</span>
        </div>
      ))}
    </div>
  );
}
