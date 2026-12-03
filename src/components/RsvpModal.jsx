import React, { useState } from "react";
import { saveRsvp } from "../firebase.js";

export default function RsvpModal({ t, lang, defaultName, onClose }) {
  const [name, setName] = useState(defaultName || "");
  const [attending, setAttending] = useState(null); // true | false | null
  const [guests, setGuests] = useState(1);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null); // null | "yes" | "no"
  const [error, setError] = useState(false);

  const canSubmit = name.trim().length > 0 && attending !== null && !busy;

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(false);
    try {
      await saveRsvp({ name, attending, guests, lang });
      try {
        localStorage.setItem("rsvp_done", attending ? "yes" : "no");
      } catch {}
      setDone(attending ? "yes" : "no");
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="modal-x" onClick={onClose} aria-label={t.close}>
          ×
        </button>

        {done ? (
          <div className="rsvp-done">
            <div className="rsvp-heart">{done === "yes" ? "♥" : "✿"}</div>
            <p>{done === "yes" ? t.thanksYes : t.thanksNo}</p>
            <button className="btn-solid" onClick={onClose}>
              {t.close}
            </button>
          </div>
        ) : (
          <>
            <h3 className="modal-title">{t.rsvpTitle}</h3>
            <p className="modal-desc">{t.rsvpDesc}</p>

            <label className="field-label">{t.nameLabel}</label>
            <input
              className="field"
              value={name}
              maxLength={60}
              placeholder={t.nameInput}
              onChange={(e) => setName(e.target.value)}
            />

            <label className="field-label">{t.willAttend}</label>
            <button
              type="button"
              className={`choice ${attending === true ? "sel" : ""}`}
              onClick={() => setAttending(true)}
            >
              <span>{t.yes}</span>
              <i className="choice-ico">✓</i>
            </button>
            <button
              type="button"
              className={`choice ${attending === false ? "sel" : ""}`}
              onClick={() => setAttending(false)}
            >
              <span>{t.no}</span>
              <i className="choice-ico">✕</i>
            </button>

            {attending === true && (
              <div className="guests">
                <label className="field-label">{t.guestsLabel}</label>
                <div className="stepper" dir="ltr">
                  <button type="button" onClick={() => setGuests((g) => Math.max(1, g - 1))}>
                    −
                  </button>
                  <span>{guests}</span>
                  <button type="button" onClick={() => setGuests((g) => Math.min(10, g + 1))}>
                    +
                  </button>
                </div>
              </div>
            )}

            {error && <div className="form-err">{t.error}</div>}

            <button className="btn-solid wide" disabled={!canSubmit} onClick={submit}>
              {busy ? t.sending : t.confirm}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
