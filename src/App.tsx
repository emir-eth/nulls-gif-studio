import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CHARACTERS, getCharacter, loopSrc, type Character } from "./data/characters";
import { MAKER } from "./data/maker";
import { MOODS, type MoodId } from "./data/moods";
import { dictionary } from "./i18n";
import { captureDrawAsGif, captureVideoLoopAsGif } from "./lib/captureGif";
import { downloadUrl } from "./lib/gifEncode";
import { drawPortrait } from "./lib/portrait";
import { Intro } from "./Intro";

const HANDLE_KEY = "nulls-gifs-handle";
const EXPORT_SIZE = 320;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(src));
    img.src = src;
  });
}

function fitCanvas(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = canvas.clientWidth;
  const next = Math.max(1, Math.round(size * dpr));
  if (canvas.width !== next || canvas.height !== next) {
    canvas.width = next;
    canvas.height = next;
  }
}

function whoTag(handle: string) {
  const trimmed = handle.trim().replace(/^@/, "");
  return trimmed ? `@${trimmed}` : MAKER.xTag;
}

function openShare(text: string) {
  const intent = `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
  window.open(intent, "_blank", "noopener,noreferrer");
}

export default function App() {
  const [characterId, setCharacterId] = useState("laurel");
  const [mood, setMood] = useState<MoodId>("idle");
  const [handle, setHandle] = useState(() => localStorage.getItem(HANDLE_KEY) ?? "");
  const [images, setImages] = useState<Record<string, HTMLImageElement>>({});
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [gifUrl, setGifUrl] = useState<string | null>(null);
  const [gifName, setGifName] = useState("");
  const [error, setError] = useState("");
  const [needsTap, setNeedsTap] = useState(false);
  const [intro, setIntro] = useState(true);

  const character = getCharacter(characterId);
  const loop = loopSrc(character, mood);
  const [seenSrc, setSeenSrc] = useState(loop);
  const [videoReady, setVideoReady] = useState(false);
  if (seenSrc !== loop) {
    setSeenSrc(loop);
    setVideoReady(false);
  }

  const t = dictionary("en");
  const moodCopy = t.moods[mood];
  const ready = loop ? videoReady : Boolean(images[character.id]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const studioRef = useRef<HTMLElement>(null);
  const gifUrlRef = useRef<string | null>(null);

  const clearGif = () => {
    if (gifUrlRef.current) URL.revokeObjectURL(gifUrlRef.current);
    gifUrlRef.current = null;
    setGifUrl(null);
    setGifName("");
  };

  const rememberGif = (url: string, name: string) => {
    if (gifUrlRef.current) URL.revokeObjectURL(gifUrlRef.current);
    gifUrlRef.current = url;
    setGifUrl(url);
    setGifName(name);
  };

  const pickCharacter = (id: string, scroll: boolean) => {
    if (id !== characterId) clearGif();
    setCharacterId(id);
    setError("");
    setNeedsTap(false);
    if (scroll && window.innerWidth < 900) {
      studioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const pickMood = (next: MoodId) => {
    if (next !== mood) clearGif();
    setMood(next);
    setError("");
    setNeedsTap(false);
  };

  useEffect(() => {
    if (!intro) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [intro]);

  useEffect(() => {
    localStorage.removeItem("nulls-gifs-locale");
    document.documentElement.lang = "en";
    document.title = "NULLS « gif studio »";
  }, []);

  useEffect(() => {
    localStorage.setItem(HANDLE_KEY, handle);
  }, [handle]);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", character.accent);
  }, [character]);

  useEffect(() => {
    let cancel = false;
    void (async () => {
      const entries: [string, HTMLImageElement][] = [];
      for (const item of CHARACTERS) {
        try {
          const img = await loadImage(item.src);
          if (img.decode) await img.decode().catch(() => undefined);
          entries.push([item.id, img]);
        } catch {
          /* the <img> tag still shows the file if decode fails */
        }
      }
      if (!cancel) setImages(Object.fromEntries(entries));
    })();
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (gifUrlRef.current) URL.revokeObjectURL(gifUrlRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        setCharacterId((current) => {
          const index = CHARACTERS.findIndex((item) => item.id === current);
          const step = event.key === "ArrowRight" ? 1 : -1;
          const next = (index + step + CHARACTERS.length) % CHARACTERS.length;
          return CHARACTERS[next].id;
        });
        clearGif();
        setError("");
      }
      if (event.key >= "1" && event.key <= String(MOODS.length)) {
        const next = MOODS[Number(event.key) - 1];
        if (!next) return;
        event.preventDefault();
        setMood(next);
        clearGif();
        setError("");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (loop) return;
    const canvas = canvasRef.current;
    const img = images[character.id];
    if (!canvas || !img) return;

    let frame = 0;
    const start = performance.now();

    const paint = (now: number) => {
      fitCanvas(canvas);
      const ctx = canvas.getContext("2d");
      if (ctx && canvas.width > 0) {
        drawPortrait(ctx, {
          img,
          mood,
          accent: character.accent,
          bg: character.bg,
          time: (now - start) / 1000,
          width: canvas.width,
          height: canvas.height,
        });
      }
      frame = requestAnimationFrame(paint);
    };

    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, [character, images, loop, mood]);

  const burnHud = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const bar = Math.round(h * 0.08);
    ctx.fillStyle = "rgba(10,8,8,0.6)";
    ctx.fillRect(0, 0, w, bar);
    ctx.fillRect(0, h - bar, w, bar);
    ctx.fillStyle = character.accent;
    ctx.font = `bold ${Math.max(8, Math.round(w * 0.028))}px "Press Start 2P", monospace`;
    ctx.fillText("NULLS", w * 0.03, bar * 0.68);
    ctx.fillStyle = "rgba(243,236,228,0.9)";
    ctx.font = `${Math.max(10, Math.round(w * 0.034))}px "IBM Plex Mono", monospace`;
    ctx.fillText(`${character.name} · ${moodCopy.label}`, w * 0.3, bar * 0.64);
    ctx.fillText(whoTag(handle), w * 0.03, h - bar * 0.34);
    ctx.fillStyle = character.accent;
    ctx.fillRect(0, h - 4, w, 4);
  };

  const makeGif = async () => {
    if (busy || !ready) return;
    setBusy(true);
    setError("");
    setProgress(0);
    const filename = `nulls-${character.id}-${mood}.gif`;
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      let blob: Blob;
      if (loop) {
        const video = videoRef.current;
        if (!video) throw new Error("video");
        blob = await captureVideoLoopAsGif({
          video,
          width: EXPORT_SIZE,
          height: EXPORT_SIZE,
          onProgress: setProgress,
          drawOverlay: burnHud,
        });
      } else {
        const img = images[character.id];
        if (!img) throw new Error("image");
        blob = await captureDrawAsGif({
          width: EXPORT_SIZE,
          height: EXPORT_SIZE,
          frameCount: 24,
          fps: 12,
          onProgress: setProgress,
          draw: (ctx, time, w, h) => {
            drawPortrait(ctx, {
              img,
              mood,
              accent: character.accent,
              bg: character.bg,
              time,
              width: w,
              height: h,
              hud: {
                name: character.name,
                mood: moodCopy.label,
                handle: whoTag(handle),
              },
            });
          },
        });
      }
      const url = URL.createObjectURL(blob);
      rememberGif(url, filename);
      downloadUrl(url, filename);
    } catch {
      setError(t.encodeFail);
    } finally {
      setBusy(false);
      setProgress(0);
    }
  };

  const share = () => {
    openShare(t.shareText(character.name, mood, whoTag(handle)));
  };

  return (
    <div className="app" style={{ "--accent": character.accent } as CSSProperties}>
      {intro ? <Intro onDone={() => setIntro(false)} /> : null}
      <header>
        <div className="wrap mast">
          <div className="brand">
            <span className="mark">
              <img src="/logo.jpg" alt="" />
            </span>
            <div>
              <p className="word">NULLS</p>
              <p className="brand-sub">{t.studio}</p>
            </div>
          </div>
          <div className="bar-links">
            <a className="chip" href={MAKER.nullsUrl} target="_blank" rel="noreferrer">
              {MAKER.nullsTag}
            </a>
            <a className="chip" href={MAKER.xUrl} target="_blank" rel="noreferrer">
              {MAKER.xTag}
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="wrap studio" ref={studioRef}>
          <div className="stage-col">
            <div className={`stage fx-${mood}`} data-mood={mood}>
              {loop ? (
                <video
                  key={loop}
                  ref={videoRef}
                  src={loop}
                  poster={character.src}
                  muted
                  loop
                  playsInline
                  autoPlay
                  preload="auto"
                  onCanPlay={() => {
                    setVideoReady(true);
                    setNeedsTap(false);
                    void videoRef.current?.play().catch(() => setNeedsTap(true));
                  }}
                  onError={() => setError(t.videoFail)}
                />
              ) : (
                <canvas ref={canvasRef} />
              )}
              <div className="fx" />
              {loop ? <div className="scanlines" /> : null}
              <div className="scrim" />
              <div className="corners" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className={busy ? "badge badge-rec" : "badge"}>
                {busy ? `${t.rec} ${Math.round(progress * 100)}%` : ready ? t.live : t.loading}
              </div>
              <div className="lower">
                <strong>{character.name}</strong>
                <em>{moodCopy.label}</em>
              </div>
              {needsTap ? (
                <button
                  type="button"
                  className="tap"
                  onClick={() => void videoRef.current?.play().then(() => setNeedsTap(false))}
                >
                  {t.play}
                </button>
              ) : null}
            </div>

            <div className="meta">
              <p className="eyebrow">{character.trait.en}</p>
              <h2>« {moodCopy.label} »</h2>
              <p className="blurb">{moodCopy.blurb}</p>
            </div>
          </div>

          <div className="panel" aria-busy={busy}>
            <div className="cast-block">
              <p className="label">{t.cast}</p>
              <div className="tiles">
                {CHARACTERS.map((item) => (
                  <CharacterButton
                    key={item.id}
                    item={item}
                    pressed={item.id === character.id}
                    compact
                    freshLabel={t.fresh}
                    recLabel={t.rec}
                    onPick={() => pickCharacter(item.id, false)}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="label">{t.mood}</p>
              <div className="moods">
                {MOODS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="mood-btn"
                    aria-pressed={mood === id}
                    disabled={busy}
                    onClick={() => pickMood(id)}
                  >
                    {t.moods[id].label}
                  </button>
                ))}
              </div>
            </div>

            <label className="field">
              <span className="label">{t.handle}</span>
              <input
                value={handle}
                maxLength={32}
                placeholder={MAKER.handle}
                onChange={(event) => setHandle(event.target.value)}
              />
            </label>

            {busy ? (
              <div className="meter" aria-hidden="true">
                <span style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
            ) : null}
            {error ? <p className="error">{error}</p> : null}

            <div className="actions">
              <button type="button" className="btn btn-primary" disabled={!ready || busy} onClick={() => void makeGif()}>
                {busy ? `${t.encoding} ${Math.round(progress * 100)}%` : t.make}
              </button>
              <button
                type="button"
                className="btn"
                disabled={!gifUrl}
                onClick={() => gifUrl && downloadUrl(gifUrl, gifName)}
              >
                {t.download}
              </button>
              <button type="button" className="btn" onClick={share}>
                {t.share}
              </button>
            </div>

            {gifUrl ? (
              <div className="result">
                <img src={gifUrl} alt={t.exportAlt} />
                <div>
                  <p className="result-name">{gifName}</p>
                  <p className="note">{t.ready}</p>
                </div>
              </div>
            ) : null}

            <p className="hint">{t.keys}</p>
          </div>
        </section>

        <section className="wrap gallery-wrap">
          <div className="gallery-head">
            <h2>{t.castTitle}</h2>
            <p>{t.castLead}</p>
          </div>
          <div className="gallery">
            {CHARACTERS.map((item) => (
              <CharacterButton
                key={item.id}
                item={item}
                pressed={item.id === character.id}
                freshLabel={t.fresh}
                recLabel={t.rec}
                onPick={() => pickCharacter(item.id, true)}
              />
            ))}
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap foot">
          <p>
            {t.unofficial}{" "}
            <a href={MAKER.nullsUrl} target="_blank" rel="noreferrer">
              « {MAKER.nullsTag} »
            </a>
            {" · "}
            <a href={MAKER.worldUrl} target="_blank" rel="noreferrer">
              nulls.world
            </a>
          </p>
          <p>
            {t.made}{" "}
            <a href={MAKER.xUrl} target="_blank" rel="noreferrer">
              « {MAKER.xTag} »
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

function CharacterButton({
  item,
  pressed,
  compact = false,
  freshLabel,
  recLabel,
  onPick,
}: {
  item: Character;
  pressed: boolean;
  compact?: boolean;
  freshLabel: string;
  recLabel: string;
  onPick: () => void;
}) {
  const idle = item.loops?.idle;
  return (
    <button
      type="button"
      className={compact ? "tile" : "poster"}
      aria-pressed={pressed}
      aria-label={item.name}
      style={{ "--ring": item.accent } as CSSProperties}
      onClick={onPick}
    >
      {idle && !compact ? (
        <video className="media" src={idle} poster={item.src} muted loop playsInline autoPlay preload="metadata" />
      ) : (
        <img className={item.loops ? "media" : "media media-live"} src={item.src} alt="" />
      )}
      <span className={item.fresh ? "tag tag-new" : "tag"}>{item.fresh ? freshLabel : recLabel}</span>
      {compact ? <span className="tile-name">{item.name}</span> : (
        <span className="poster-name">
          <strong>{item.name}</strong>
          <small>{item.trait.en}</small>
        </span>
      )}
    </button>
  );
}
