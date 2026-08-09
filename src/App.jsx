import { useEffect, useMemo, useRef, useState } from "react";
import entryVideo from "@/assets/entry3.mp4";
import bgAudio from "@/assets/audio.mp3";
import brideImg from "@/assets/bride.png";
import g1 from "@/assets/1.jpeg";
import g2 from "@/assets/2.jpeg";
import g3 from "@/assets/3.jpeg";
import g4 from "@/assets/4.jpeg";
import g5 from "@/assets/5.jpeg";
import g6 from "@/assets/6.jpeg";

const TARGET_DATE = new Date("2026-08-29T16:00:00").getTime();

const GALLERY_ITEMS = [
  { src: g1, caption: "Our radiant Dilini" },
  { src: g2, caption: "That signature smile" },
  { src: g3, caption: "Golden hour glow" },
  { src: g4, caption: "Simply stunning" },
  { src: g5, caption: "Pure sunshine" },
  { src: g6, caption: "Effortlessly beautiful" },
];

function useGuestName() {
  return useMemo(() => {
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("guest");
    return raw ? decodeURIComponent(raw).trim() : "";
  }, []);
}

/* --------------------------------------------------------
   Ambient background — falling petals + drifting sparkles
   -------------------------------------------------------- */
function Ambient({ petalCount = 18, sparkleCount = 8 }) {
  const petals = useMemo(
    () =>
      Array.from({ length: petalCount }).map((_, i) => {
        const size = 10 + Math.random() * 18;
        return {
          id: i,
          left: Math.random() * 100,
          delay: Math.random() * 12,
          duration: 12 + Math.random() * 14,
          drift: (Math.random() * 160 - 80).toFixed(0) + "px",
          spin: (Math.random() * 720 - 360).toFixed(0) + "deg",
          size,
          hue: Math.random() > 0.5 ? "var(--rose)" : "var(--lilac)",
          opacity: 0.55 + Math.random() * 0.35,
        };
      }),
    [petalCount]
  );

  const sparkles = useMemo(
    () =>
      Array.from({ length: sparkleCount }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 30 + Math.random() * 60,
        sx: (Math.random() * 80 - 40).toFixed(0) + "px",
        sy: (Math.random() * -140 - 20).toFixed(0) + "px",
        duration: 14 + Math.random() * 12,
        delay: Math.random() * 8,
      })),
    [sparkleCount]
  );

  return (
    <div className="ambient" aria-hidden="true">
      {petals.map((p) => (
        <div
          key={p.id}
          className="petal"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            animationDelay: `-${p.delay}s`,
            animationDuration: `${p.duration}s`,
            opacity: p.opacity,
            "--drift": p.drift,
            "--spin": p.spin,
          }}
        >
          <PetalSVG color={p.hue} />
        </div>
      ))}
      {sparkles.map((s) => (
        <div
          key={s.id}
          className="sparkle"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `-${s.delay}s`,
            animationDuration: `${s.duration}s`,
            "--sx": s.sx,
            "--sy": s.sy,
          }}
        />
      ))}
    </div>
  );
}

function PetalSVG({ color = "var(--rose)" }) {
  return (
    <svg viewBox="0 0 32 32" fill="none">
      <path
        d="M16 3 C22 8, 28 13, 25 22 C22 29, 10 29, 7 22 C4 13, 10 8, 16 3 Z"
        fill={color}
        opacity="0.85"
      />
    </svg>
  );
}

/* --------------------------------------------------------
   Loader — plays entry.mp4; only finishes when the video has
   ended AND the rest of the page is fully loaded, so the
   reveal is seamless. A user tap always skips immediately.
   -------------------------------------------------------- */
function Loader({ onDone, guestName }) {
  const [leaving, setLeaving] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [pageReady, setPageReady] = useState(() =>
    typeof document !== "undefined" && document.readyState === "complete"
  );
  const videoRef = useRef(null);
  const finishedRef = useRef(false);

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setLeaving(true);
    setTimeout(() => onDone(), 900);
  };

  // Wait for window 'load' — all images/fonts/audio metadata ready.
  useEffect(() => {
    if (pageReady) return;
    const handleLoad = () => setPageReady(true);
    window.addEventListener("load", handleLoad);
    return () => window.removeEventListener("load", handleLoad);
  }, [pageReady]);

  // When BOTH the video is done AND the page is ready, finish.
  useEffect(() => {
    if (videoEnded && pageReady) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoEnded, pageReady]);

  // Kick off video playback; hard safety fallback so we can never hang.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
    // If neither 'ended' nor 'load' ever fire, force finish after 15s.
    const fallback = setTimeout(finish, 15000);
    return () => clearTimeout(fallback);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`loader loader-video ${leaving ? "leaving" : ""}`}
      onClick={finish}
      role="button"
      tabIndex={0}
      aria-label="Skip intro"
    >
      <video
        ref={videoRef}
        className="loader-video-el"
        src={entryVideo}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={() => setVideoEnded(true)}
      />
      {guestName && (
        <div className="loader-guest">Dearest {guestName}</div>
      )}
      <div className="loader-skip">tap to skip</div>
    </div>
  );
}

/* --------------------------------------------------------
   Countdown
   -------------------------------------------------------- */
function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target - now);
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    expired: diff === 0,
  };
}

function CountCard({ value, label }) {
  const [tick, setTick] = useState(false);
  const prev = useRef(value);
  useEffect(() => {
    if (prev.current !== value) {
      setTick(true);
      const id = setTimeout(() => setTick(false), 400);
      prev.current = value;
      return () => clearTimeout(id);
    }
  }, [value]);
  return (
    <div className="count-card">
      <span className={`count-num ${tick ? "tick" : ""}`}>
        {String(value).padStart(2, "0")}
      </span>
      <div className="count-label">{label}</div>
    </div>
  );
}

function Countdown() {
  const { days, hours, minutes, seconds, expired } = useCountdown(TARGET_DATE);
  if (expired) {
    return <div className="countdown-live">The celebration has begun! 🎉</div>;
  }
  return (
    <div className="countdown-grid">
      <CountCard value={days} label="Days" />
      <CountCard value={hours} label="Hours" />
      <CountCard value={minutes} label="Minutes" />
      <CountCard value={seconds} label="Seconds" />
    </div>
  );
}

/* --------------------------------------------------------
   Ripple pill button
   -------------------------------------------------------- */
function PillButton({ children, href, onClick }) {
  const ref = useRef(null);
  const handleClick = (e) => {
    const btn = ref.current;
    if (btn) {
      const rect = btn.getBoundingClientRect();
      btn.style.setProperty("--rx", `${e.clientX - rect.left}px`);
      btn.style.setProperty("--ry", `${e.clientY - rect.top}px`);
      btn.classList.remove("rippling");
      void btn.offsetWidth;
      btn.classList.add("rippling");
    }
    if (onClick) onClick(e);
  };
  const Tag = href ? "a" : "button";
  return (
    <Tag
      className="pill-btn"
      ref={ref}
      onClick={handleClick}
      {...(href ? { href, target: "_blank", rel: "noopener noreferrer" } : { type: "button" })}
    >
      {children}
    </Tag>
  );
}

/* --------------------------------------------------------
   Gallery + Lightbox
   -------------------------------------------------------- */
function Gallery() {
  const [openIdx, setOpenIdx] = useState(null);

  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e) => e.key === "Escape" && setOpenIdx(null);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openIdx]);

  return (
    <>
      <div className="gallery-grid">
        {GALLERY_ITEMS.map((item, i) => (
          <button
            key={i}
            type="button"
            className="gallery-item"
            data-reveal
            data-delay={(i % 4) + 1}
            onClick={() => setOpenIdx(i)}
            aria-label={`Open photo: ${item.caption}`}
          >
            <div className="polaroid-photo">
              <img src={item.src} alt={item.caption} loading="lazy" />
            </div>
            <div className="polaroid-caption">{item.caption}</div>
          </button>
        ))}
      </div>

      {openIdx !== null && (
        <div className="lightbox" onClick={() => setOpenIdx(null)} role="dialog" aria-modal="true">
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close"
              onClick={() => setOpenIdx(null)}
              aria-label="Close photo"
            >
              ×
            </button>
            <img
              src={GALLERY_ITEMS[openIdx].src}
              alt={GALLERY_ITEMS[openIdx].caption}
            />
            <div className="lightbox-caption">{GALLERY_ITEMS[openIdx].caption}</div>
          </div>
        </div>
      )}
    </>
  );
}

/* --------------------------------------------------------
   Scroll reveal hook — only starts once the site is visible
   -------------------------------------------------------- */
function useScrollReveal(active) {
  useEffect(() => {
    if (!active) return;
    const els = document.querySelectorAll("[data-reveal]:not(.is-revealed)");
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [active]);
}

/* --------------------------------------------------------
   Decorative floral divider (inline)
   -------------------------------------------------------- */
function FloralDivider() {
  return (
    <div className="section-divider" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2c-1.5 2-1.5 4 0 6 1.5-2 1.5-4 0-6zM12 10c-1 0-2 1-2 2s1 2 2 2 2-1 2-2-1-2-2-2zM12 16c-1.5 2-1.5 4 0 6 1.5-2 1.5-4 0-6z" />
      </svg>
    </div>
  );
}

/* --------------------------------------------------------
   Corner floral flourish
   -------------------------------------------------------- */
function CornerFloral({ position }) {
  return (
    <svg
      className={`corner-floral ${position}`}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 6 Q40 14 60 40 Q80 66 110 74"
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M22 18 Q26 8 36 10 Q34 22 22 18 Z" fill="currentColor" opacity="0.9" />
      <path d="M42 30 Q50 22 60 28 Q54 40 42 30 Z" fill="currentColor" opacity="0.8" />
      <path d="M64 48 Q74 42 84 50 Q76 62 64 48 Z" fill="currentColor" opacity="0.85" />
      <path d="M88 66 Q98 62 106 70 Q98 80 88 66 Z" fill="currentColor" opacity="0.75" />
      <circle cx="14" cy="18" r="2.4" fill="currentColor" />
      <circle cx="36" cy="34" r="2" fill="currentColor" />
      <circle cx="60" cy="52" r="2.2" fill="currentColor" />
      <circle cx="84" cy="70" r="2" fill="currentColor" />
    </svg>
  );
}

/* --------------------------------------------------------
   Music player — plays audio.mp3 across the whole site
   -------------------------------------------------------- */
function MusicPlayer() {
  const audioRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Try to autoplay unmuted first. If the browser blocks it, fall back to
  // muted autoplay and unmute on the first user interaction (below).
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = 0.55;
    a.muted = false;
    const p = a.play();
    if (p && typeof p.catch === "function") {
      p.then(() => {
        setMuted(false);
        setPlaying(true);
      }).catch(() => {
        // Unmuted autoplay was blocked — start muted so audio at least begins,
        // then unmute on first interaction.
        a.muted = true;
        setMuted(true);
        const p2 = a.play();
        if (p2 && typeof p2.catch === "function") {
          p2.then(() => setPlaying(true)).catch(() => setPlaying(false));
        }
      });
    } else {
      setPlaying(true);
    }
  }, []);

  // If unmuted autoplay was blocked, the first user interaction unmutes it.
  // Skip if the interaction was on the music toggle itself — that button
  // manages mute state directly and we don't want to fight it.
  useEffect(() => {
    let done = false;
    const handleFirstInteract = (e) => {
      if (done) return;
      if (e.target && e.target.closest && e.target.closest(".music-toggle")) return;
      const a = audioRef.current;
      if (!a || !a.muted) {
        done = true;
        cleanup();
        return;
      }
      a.muted = false;
      setMuted(false);
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      setPlaying(true);
      done = true;
      cleanup();
    };
    const events = ["pointerdown", "keydown", "touchstart"];
    const cleanup = () => events.forEach((ev) => window.removeEventListener(ev, handleFirstInteract));
    events.forEach((ev) => window.addEventListener(ev, handleFirstInteract));
    return cleanup;
  }, []);

  const toggle = (e) => {
    e.stopPropagation();
    const a = audioRef.current;
    if (!a) return;
    const willMute = !a.muted;
    a.muted = willMute;
    if (!willMute && a.paused) {
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
    setMuted(willMute);
    setPlaying(!a.paused);
  };

  return (
    <>
      <audio ref={audioRef} src={bgAudio} loop preload="auto" />
      <button
        type="button"
        className={`music-toggle ${playing && !muted ? "on" : "off"}`}
        onClick={toggle}
        aria-label={muted ? "Unmute music" : "Mute music"}
        title={muted ? "Play music" : "Mute music"}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M9 9v6h4l5 4V5l-5 4H9z"
            fill="currentColor"
          />
          {muted && (
            <path
              d="M3 3 L21 21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
          {!muted && (
            <>
              <path
                d="M17 8.5 Q19 12 17 15.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
                opacity="0.7"
              />
              <path
                d="M20 6 Q23 12 20 18"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
                opacity="0.5"
              />
            </>
          )}
        </svg>
      </button>
    </>
  );
}

/* --------------------------------------------------------
   Dress silhouette (gold line-art)
   -------------------------------------------------------- */
function DressSVG() {
  return (
    <svg viewBox="0 0 100 140" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="dressGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#f8d7e3" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#e4d1f0" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      {/* hanger loop */}
      <path
        d="M50 4 Q46 8 50 12 Q54 8 50 4 Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
      />
      <line x1="50" y1="12" x2="50" y2="22" stroke="currentColor" strokeWidth="1" />
      {/* hanger bar */}
      <path
        d="M22 30 Q50 20 78 30"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      {/* dress body */}
      <path
        d="M32 32 Q40 40 42 50 Q35 62 30 80 Q22 108 18 130 Q50 138 82 130 Q78 108 70 80 Q65 62 58 50 Q60 40 68 32 Q58 30 50 34 Q42 30 32 32 Z"
        fill="url(#dressGrad)"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* waist cinch */}
      <path
        d="M35 60 Q50 66 65 60"
        stroke="currentColor"
        strokeWidth="0.8"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="50" cy="63" r="1.6" fill="currentColor" />
      {/* skirt fold hints */}
      <path
        d="M32 90 Q34 110 30 128"
        stroke="currentColor"
        strokeWidth="0.6"
        fill="none"
        opacity="0.5"
      />
      <path
        d="M50 92 Q50 112 50 130"
        stroke="currentColor"
        strokeWidth="0.6"
        fill="none"
        opacity="0.5"
      />
      <path
        d="M68 90 Q66 110 70 128"
        stroke="currentColor"
        strokeWidth="0.6"
        fill="none"
        opacity="0.5"
      />
      {/* small flower on waist */}
      <circle cx="50" cy="63" r="4" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.7" />
    </svg>
  );
}

/* --------------------------------------------------------
   Small ornamental corner (for invitation card)
   -------------------------------------------------------- */
function CornerOrnament() {
  return (
    <svg viewBox="0 0 60 60" fill="none" aria-hidden="true">
      <path
        d="M4 30 Q4 4 30 4"
        stroke="currentColor"
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M14 14 Q18 8 24 10 Q22 18 14 14 Z" fill="currentColor" opacity="0.85" />
      <path d="M22 22 Q28 18 34 22 Q30 30 22 22 Z" fill="currentColor" opacity="0.7" />
      <circle cx="10" cy="20" r="1.4" fill="currentColor" />
      <circle cx="20" cy="10" r="1.4" fill="currentColor" />
      <circle cx="30" cy="30" r="1.6" fill="currentColor" />
    </svg>
  );
}

/* --------------------------------------------------------
   Main App
   -------------------------------------------------------- */
export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [entered, setEntered] = useState(false);
  const [petalCount, setPetalCount] = useState(14);
  const guestName = useGuestName();

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setPetalCount(mq.matches ? 22 : 12);
    const handler = (e) => setPetalCount(e.matches ? 22 : 12);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  useEffect(() => {
    if (loaded) requestAnimationFrame(() => setEntered(true));
  }, [loaded]);

  useScrollReveal(loaded);

  return (
    <>
      <MusicPlayer />

      {/* Ambient petals start drifting immediately so they're mid-flight when
          the loader fades away. They sit behind the loader (which is opaque)
          during the intro, so the user never sees them until the reveal. */}
      <Ambient petalCount={petalCount} sparkleCount={6} />

      {!loaded && <Loader onDone={() => setLoaded(true)} guestName={guestName} />}

      <main className={`site ${entered ? "entered" : ""}`} aria-hidden={!loaded}>
        {/* Hero */}
        <section className="hero">
          <CornerFloral position="tl" />
          <CornerFloral position="tr" />
          <CornerFloral position="bl" />
          <CornerFloral position="br" />

          <div className="hero-photo" data-reveal>
            <img src={brideImg} alt="Dilini, the bride-to-be" />
          </div>

          <div className="hero-copy">
            <div className="hero-mini" data-reveal>You're invited</div>
            <h1 className="hero-title" data-reveal data-delay="1">
              Bride to Be Celebration
            </h1>
            <p className="hero-sub" data-reveal data-delay="2">
              Our girl is getting married! 💖
            </p>
            <p className="hero-name" data-reveal data-delay="3">
              Honoring Dilini
            </p>
            {guestName && (
              <p className="hero-guest" data-reveal data-delay="4">
                <span>Dearest guest</span>
                {guestName}
              </p>
            )}
          </div>
        </section>

        {/* Description */}
        <section className="description">
          <div data-reveal><FloralDivider /></div>
          <p data-reveal data-delay="1">
            Before Dilini says "I DO," let's get together for an evening full of laughs,
            games, good food, and lots of love! 🥂💐 I'd absolutely love to have you there
            to celebrate this special chapter with us.
          </p>
          <div data-reveal data-delay="2"><FloralDivider /></div>
        </section>

        {/* Countdown — same ornamental card frame as the other sections */}
        <section className="countdown">
          <div className="countdown-card" data-reveal>
            <div className="cd-corner tl" aria-hidden="true"><CornerOrnament /></div>
            <div className="cd-corner tr" aria-hidden="true"><CornerOrnament /></div>
            <div className="cd-corner bl" aria-hidden="true"><CornerOrnament /></div>
            <div className="cd-corner br" aria-hidden="true"><CornerOrnament /></div>

            <div className="cd-inner">
              <div className="cd-eyebrow" data-reveal data-delay="1">
                <span className="ic-line" /> Counting Down <span className="ic-line" />
              </div>
              <div className="cd-heading" data-reveal data-delay="2">
                Tick-tock, love o'clock
              </div>
              <div data-reveal data-delay="3">
                <Countdown />
              </div>
              <div className="cd-note" data-reveal data-delay="4">
                until we celebrate together 💕
              </div>
            </div>
          </div>
        </section>

        {/* Event Details — Save-the-Date invitation card */}
        <section className="event-details">
          <div className="invitation-card" data-reveal>
            <div className="ic-corner tl" aria-hidden="true"><CornerOrnament /></div>
            <div className="ic-corner tr" aria-hidden="true"><CornerOrnament /></div>
            <div className="ic-corner bl" aria-hidden="true"><CornerOrnament /></div>
            <div className="ic-corner br" aria-hidden="true"><CornerOrnament /></div>

            <div className="ic-inner">
              <div className="ic-eyebrow" data-reveal data-delay="1">
                <span className="ic-line" /> Save the Date <span className="ic-line" />
              </div>

              <div className="ic-date" data-reveal data-delay="2">
                <div className="ic-weekday">Saturday</div>
                <div className="ic-daynum">
                  <span className="ic-month-side left">Aug</span>
                  <span className="ic-num">29</span>
                  <span className="ic-month-side right">2026</span>
                </div>
                <div className="ic-flourish" aria-hidden="true">
                  <svg viewBox="0 0 120 12" fill="none">
                    <path d="M2 6 Q30 2 60 6 T118 6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" fill="none" />
                    <circle cx="60" cy="6" r="2.5" fill="currentColor" />
                    <circle cx="20" cy="6" r="1.2" fill="currentColor" opacity="0.7" />
                    <circle cx="100" cy="6" r="1.2" fill="currentColor" opacity="0.7" />
                  </svg>
                </div>
              </div>

              <div className="ic-meta-grid">
                <div className="ic-meta" data-reveal data-delay="3">
                  <div className="ic-meta-label">Ceremony begins</div>
                  <div className="ic-meta-value">4:00 PM</div>
                  <div className="ic-meta-hint">onwards</div>
                </div>
                <div className="ic-meta-divider" aria-hidden="true" />
                <div className="ic-meta" data-reveal data-delay="4">
                  <div className="ic-meta-label">Held at</div>
                  <div className="ic-meta-value">Bride's Nest</div>
                  <div className="ic-meta-hint">an intimate setting</div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Dress Code — Palette / mood-board card */}
        <section className="dress-code">
          <div className="palette-card" data-reveal>
            <div className="pc-corner tl" aria-hidden="true"><CornerOrnament /></div>
            <div className="pc-corner tr" aria-hidden="true"><CornerOrnament /></div>
            <div className="pc-corner bl" aria-hidden="true"><CornerOrnament /></div>
            <div className="pc-corner br" aria-hidden="true"><CornerOrnament /></div>

            <div className="pc-inner">
              <div className="pc-eyebrow" data-reveal data-delay="1">
                <span className="ic-line" /> Dress Code <span className="ic-line" />
              </div>

              <div className="pc-main">
                <div className="pc-dress" data-reveal data-delay="2" aria-hidden="true">
                  <DressSVG />
                </div>
                <div className="pc-title" data-reveal data-delay="2">
                  <div className="pc-headline">Pastel Colours</div>
                  <div className="pc-tag">— soft · dreamy · romantic —</div>
                </div>
              </div>

              <div className="pc-palette" data-reveal data-delay="3">
                {[
                  { name: "Blush", hex: "#f8d7e3" },
                  { name: "Rose", hex: "#f4b8cc" },
                  { name: "Lilac", hex: "#e4d1f0" },
                  { name: "Lavender", hex: "#d3c0ea" },
                  { name: "Cream", hex: "#fff2e6" },
                  { name: "Gold", hex: "#ead1a0" },
                ].map((c, i) => (
                  <div
                    key={c.name}
                    className="pc-chip"
                    style={{ animationDelay: `${0.4 + i * 0.08}s` }}
                  >
                    <span className="chip-swatch" style={{ background: c.hex }} />
                    <span className="chip-label">{c.name}</span>
                    <span className="chip-hex">{c.hex.toUpperCase()}</span>
                  </div>
                ))}
              </div>

              <div className="pc-note" data-reveal data-delay="4">
                {/* <div className="pc-note-icon" aria-hidden="true">
                  <svg viewBox="0 0 40 40" fill="none">
                    <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
                    <path d="M14 22 Q20 12 26 22 Q20 30 14 22 Z" fill="currentColor" opacity="0.85" />
                    <circle cx="20" cy="20" r="2.5" fill="#fff" />
                  </svg>
                </div> */}
                <div className="pc-note-body">
                  <div className="pc-note-title">A little something extra</div>
                  <div className="pc-note-text">
                    Don't forget to bring your fresh flowers… and lovely candies too!
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Gallery */}
        <section className="gallery">
          <h2 className="section-h" data-reveal>Meet Our Bride-to-Be ✨</h2>
          <p className="section-sub" data-reveal data-delay="1">
            A few of our favourite looks of Dilini
          </p>
          <Gallery />
        </section>

        {/* Closing */}
        <section className="closing">
          <div data-reveal><FloralDivider /></div>
          <p className="closing-msg" data-reveal data-delay="1">
            Can't wait to celebrate with you! 💕
          </p>
          <div className="footer-flourish" data-reveal data-delay="2">
            <FloralDivider />
          </div>
          <div className="footer-credit" data-reveal data-delay="3">
            with love ✿ for Dilini
          </div>
        </section>
      </main>
    </>
  );
}
