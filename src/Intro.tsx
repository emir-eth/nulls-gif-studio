import { useEffect, useRef, useState } from "react";

const HOLD_MS = 4000;

export function Intro({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const timer = window.setTimeout(() => setLeaving(true), HOLD_MS);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => doneRef.current(), 520);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setLeaving(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <button
      type="button"
      className={leaving ? "intro intro-out" : "intro"}
      aria-label="Enter the studio"
      onClick={() => setLeaving(true)}
      onAnimationEnd={(event) => {
        if (event.animationName === "intro-out") doneRef.current();
      }}
    >
      <span className="intro-card">
        <img className="intro-logo" src="/logo.jpg" alt="" />
        <span className="intro-word">NULLS</span>
        <span className="intro-sub">« gif studio »</span>
        <span className="intro-line" aria-hidden="true" />
      </span>
      <span className="intro-skip">click to enter</span>
    </button>
  );
}
