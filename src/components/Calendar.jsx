import React from "react";

// تقويم الشهر مع تمييز يوم الحفل
export default function Calendar({ date, t }) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth();
  const day = d.getDate();
  const first = new Date(year, month, 1).getDay(); // 0 = الأحد
  const total = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let i = 1; i <= total; i++) cells.push(i);

  return (
    <div className="cal-frame">
      <div className="cal-orn top">❖</div>
      <div className="cal">
        <div className="cal-title">
          {t.months[month]} {year}
        </div>
        <div className="cal-grid cal-head">
          {t.weekdays.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <div className="cal-grid">
          {cells.map((c, i) => (
            <span key={i} className={c === day ? "cal-day on" : "cal-day"}>
              {c === day ? <b>♥</b> : null}
              {c === day ? <i>{c}</i> : c}
            </span>
          ))}
        </div>
      </div>
      <div className="cal-orn bottom">❖</div>
    </div>
  );
}
