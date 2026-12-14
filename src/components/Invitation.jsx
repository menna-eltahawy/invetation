import React, { useEffect, useRef, useState } from "react";
import { config } from "../config.js";
import Countdown from "./Countdown.jsx";
import Calendar from "./Calendar.jsx";
import RsvpModal from "./RsvpModal.jsx";
import Petals from "./Petals.jsx";
import useReveal from "./useReveal.js";

function Reveal({ children, className = "" }) {
  const [ref, shown] = useReveal();
  return (
    <section ref={ref} className={`reveal ${shown ? "in" : ""} ${className}`}>
      {children}
    </section>
  );
}

const Divider = () => (
  <div className="divider" aria-hidden="true">
    <span />
    <em>❖</em>
    <span />
  </div>
);

const SCROLL_SPEED = 55; // بكسل في الثانية — عدّليها لو عايزاه أبطأ أو أسرع
const SCROLL_DELAY = 1800; // مهلة قبل ما يبدأ النزول (ms)

// نزول تلقائي هادي للدعوة؛ بيقف لو الضيف لمس الشاشة أو سكرول بنفسه
function useAutoScroll(enabled) {
  const [running, setRunning] = useState(enabled);
  const runningRef = useRef(running);
  runningRef.current = running;

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let pos = window.scrollY;
    let last = 0;
    const stop = () => setRunning(false);

    const step = (now) => {
      if (!last) last = now;
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      // لو الصفحة اتحركت بغير إرادتنا يبقى الضيف سكرول بنفسه
      if (Math.abs(window.scrollY - pos) > 3) return stop();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (pos >= max - 1) return stop();
      pos = Math.min(pos + SCROLL_SPEED * dt, max);
      window.scrollTo(0, pos);
      raf = requestAnimationFrame(step);
    };

    const onTouch = (e) => {
      if (e.target.closest && e.target.closest(".top-tools")) return;
      stop();
    };
    const onKey = (e) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) stop();
    };

    const timer = setTimeout(() => {
      pos = window.scrollY;
      raf = requestAnimationFrame(step);
    }, pos === 0 ? SCROLL_DELAY : 0);

    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("keydown", onKey);
    };
  }, [running]);

  return [running, setRunning];
}

export default function Invitation({ lang, setLang, t, guestName, muted, toggleMute, hasAudio }) {
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const reduceMotion =
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [autoScroll, setAutoScroll] = useAutoScroll(!reduceMotion);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  // وقف النزول التلقائي لما نافذة تأكيد الحضور تتفتح
  useEffect(() => {
    if (rsvpOpen) setAutoScroll(false);
  }, [rsvpOpen, setAutoScroll]);

  const date = new Date(config.eventDate);
  const dayName = t.weekdaysFull[date.getDay()];
  const dateText =
    lang === "ar"
      ? `${dayName} ${date.getDate()} ${t.months[date.getMonth()]} ${date.getFullYear()}`
      : `${dayName}, ${t.months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;

  return (
    <div className="invite">
      <Petals count={14} />

      <div className="top-tools">
        <button onClick={() => setLang(lang === "ar" ? "en" : "ar")}>
          {lang === "ar" ? "EN" : "عربي"}
        </button>
        <button
          className="auto-btn"
          onClick={() => setAutoScroll((v) => !v)}
          aria-label={autoScroll ? t.autoScrollOn : t.autoScrollOff}
          title={autoScroll ? t.autoScrollOn : t.autoScrollOff}
        >
          {autoScroll ? "⏸" : "▶"}
        </button>
        {hasAudio && (
          <button onClick={toggleMute} aria-label={muted ? t.unmute : t.mute}>
            {muted ? "🔇" : "🔊"}
          </button>
        )}
      </div>

      <main className="paper">
        {/* الغلاف */}
        <header className="hero">
          <h1 className="names">
            <span>{config.groom[lang]}</span>
            <em>&amp;</em>
            <span>{config.bride[lang]}</span>
          </h1>
          <img className="hero-img" src={import.meta.env.BASE_URL + "images/couple.webp"} alt="" />
        </header>

        {/* الترحيب */}
        <Reveal>
          {guestName && (
            <p className="welcome">
              {t.welcome} <strong>{guestName}</strong>
            </p>
          )}
          <p className="lead">{t.inviteLine}</p>
          <h2 className="event-name">{t.eventName}</h2>
          <Divider />
          <p className="verse">{t.verse}</p>
          <p className="verse-ref">{t.verseRef}</p>
        </Reveal>

        {/* التاريخ */}
        <Reveal>
          <Divider />
          <h3 className="section-title">{t.countdownTitle}</h3>
          <Countdown target={config.eventDate} t={t} />
          <p className="date-text">{dateText}</p>
          <p className="time-text">{config.timeText[lang]}</p>
          <Calendar date={config.eventDate} t={t} />
        </Reveal>

        {/* المكان */}
        <Reveal>
          <Divider />
          <h3 className="section-title">{t.venueTitle}</h3>
          <p className="venue-name">{config.venue[lang]}</p>
          <a className="btn-solid" href={config.mapsUrl} target="_blank" rel="noopener noreferrer">
            📍 {t.openMap}
          </a>
        </Reveal>

        {/* تأكيد الحضور */}
        <Reveal className="rsvp-sec">
          <Divider />
          <h3 className="section-title">{t.rsvpTitle}</h3>
          <p className="modal-desc center">{t.rsvpDesc}</p>
          <button className="btn-solid big" onClick={() => setRsvpOpen(true)}>
            {t.rsvpCta}
          </button>
        </Reveal>

        <footer className="foot">
          <p>{t.footer}</p>
          <p className="foot-names">
            {t.withLove} · {config.groom[lang]} &amp; {config.bride[lang]}
          </p>
        </footer>
      </main>

      {rsvpOpen && (
        <RsvpModal t={t} lang={lang} defaultName={guestName} onClose={() => setRsvpOpen(false)} />
      )}
    </div>
  );
}
