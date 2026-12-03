import React, { useState } from "react";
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

export default function Invitation({ lang, setLang, t, guestName, muted, toggleMute, hasAudio }) {
  const [rsvpOpen, setRsvpOpen] = useState(false);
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
            🗺️ {t.openMap}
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
