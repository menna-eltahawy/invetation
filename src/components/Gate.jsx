import React, { useRef, useState } from "react";
import Petals from "./Petals.jsx";
import { config } from "../config.js";

export default function Gate({ lang, setLang, t, guestName, setGuestName, onOpen, startMusic }) {
  const [phase, setPhase] = useState("idle"); // idle | opening
  const [err, setErr] = useState(false);
  const inputRef = useRef(null);

  const handleOpen = () => {
    if (phase !== "idle") return;
    if (!guestName.trim()) {
      setErr(true);
      inputRef.current?.focus();
      setTimeout(() => setErr(false), 700);
      return;
    }
    startMusic(); // الأغنية تشتغل أول ما تضغط على الظرف
    setPhase("opening");
    setTimeout(onOpen, 2300);
  };

  return (
    <div className={`gate ${phase === "opening" ? "gate-leaving" : ""}`}>
      <Petals />

      <div className="gate-lang" role="group" aria-label={t.chooseLang}>
        <button className={lang === "ar" ? "on" : ""} onClick={() => setLang("ar")}>
          العربية
        </button>
        <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>
          English
        </button>
      </div>

      <div className="gate-inner">
        <h1 className="gate-title">{t.gateTitle}</h1>
        <p className="gate-hint">{t.gateHint}</p>

        <input
          ref={inputRef}
          className={`gate-input ${err ? "shake" : ""}`}
          type="text"
          maxLength={60}
          value={guestName}
          placeholder={t.namePlaceholder}
          onChange={(e) => setGuestName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleOpen()}
        />
        {err && <div className="gate-err">{t.nameRequired}</div>}

        <button
          type="button"
          className={`envelope ${phase === "opening" ? "open" : ""}`}
          onClick={handleOpen}
          aria-label={t.tapEnvelope}
        >
          <div className="env-back" />
          <div className="env-card">
            <div className="env-card-inner">
              <span className="env-card-names">
                {config.groom[lang]} &amp; {config.bride[lang]}
              </span>
            </div>
          </div>
          <div className="env-front" />
          <div className="env-flap" />
          <div className="env-seal">♥</div>
        </button>

        <p className="gate-tap">{t.tapEnvelope}</p>
      </div>
    </div>
  );
}
