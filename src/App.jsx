import React, { useEffect, useRef, useState, useCallback } from "react";
import { dict } from "./i18n.js";
import { config } from "./config.js";
import Gate from "./components/Gate.jsx";
import Invitation from "./components/Invitation.jsx";
import Admin from "./components/Admin.jsx";

function useHashRoute() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHashRoute();
  const [lang, setLang] = useState("ar");
  const [guestName, setGuestName] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("guest");
    return fromUrl || localStorage.getItem("guest_name") || "";
  });
  const [stage, setStage] = useState("gate"); // gate | invite
  const [muted, setMuted] = useState(false);
  const audioRef = useRef(null);
  const t = dict[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
  }, [lang, t.dir]);

  // يتم استدعاؤها من ضغطة الظرف (لازم تكون ضغطة مستخدم عشان المتصفح يسمح بالصوت)
  const startMusic = useCallback(() => {
    try {
      if (!audioRef.current) {
        const a = new Audio(import.meta.env.BASE_URL + config.songPath);
        a.loop = true;
        a.volume = 0.8;
        audioRef.current = a;
      }
      const p = audioRef.current.play();
      if (p && p.catch) p.catch(() => {});
    } catch {
      /* ملف الأغنية مش موجود — عادي */
    }
  }, []);

  const toggleMute = () => {
    const a = audioRef.current;
    if (!a) return;
    a.muted = !a.muted;
    setMuted(a.muted);
  };

  const saveName = (n) => {
    setGuestName(n);
    try {
      localStorage.setItem("guest_name", n);
    } catch {}
  };

  if (hash.startsWith("#/admin")) return <Admin />;

  return stage === "gate" ? (
    <Gate
      lang={lang}
      setLang={setLang}
      t={t}
      guestName={guestName}
      setGuestName={saveName}
      onOpen={() => setStage("invite")}
      startMusic={startMusic}
    />
  ) : (
    <Invitation
      lang={lang}
      setLang={setLang}
      t={t}
      guestName={guestName}
      muted={muted}
      toggleMute={toggleMute}
      hasAudio={!!audioRef.current}
    />
  );
}
