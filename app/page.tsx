"use client";
/* eslint-disable @next/next/no-img-element -- The transparent source artwork needs its original dimensions and layering. */

import { useCallback, useEffect, useRef, useState } from "react";
import artwork from "./invitation-data.json";
import { defaultContent, parseContent, STORAGE_KEY, type InvitationContent } from "./invitation-content";

type Layer = { src: string; cls: string; x: number; y: number; w: number; h: number };
const asset = (name: string) => `/panna/${name}`;
const scenes = ["p2", ...artwork.events.map((event) => event.scene), "p8"];

function SceneArt({ scene }: { scene: string }) {
  const layers = (artwork.layers.decor as Record<string, Layer[]>)[scene] || [];
  return (
    <>
      {layers.map((layer, index) => {
        const bottom = /flowers|objects/.test(layer.cls);
        return (
          <img
            key={`${scene}-${index}`}
            className={`scene-layer layer-${layer.cls}`}
            src={asset(layer.src)}
            alt=""
            draggable={false}
            loading={index > 20 ? "lazy" : "eager"}
            style={{
              left: `${(layer.x / 1254) * 100}%`,
              width: `${(layer.w / 1254) * 100}%`,
              // Coordinates are taken from the 1254px source composition.
              ...(bottom
                ? { bottom: `calc(${(1254 - layer.y - layer.h) / 1254} * var(--stage-width))` }
                : { top: `calc(${layer.y / 1254} * var(--stage-width))` }),
              animationDelay: `${Math.min(index, 12) * 28}ms`,
            }}
          />
        );
      })}
    </>
  );
}

function Arch() {
  return (
    <div className="arch">
      <img className="arch-cap" src={asset("arch-cap.webp")} alt="" />
      <div className="arch-middle" />
      <img className="arch-foot" src={asset("arch-foot.webp")} alt="" />
    </div>
  );
}

const particles = Array.from({ length: 9 }, (_, i) => ({
  left: `${(i * 37 + 11) % 96}%`,
  delay: `${-((i * 3) % 15)}s`,
  duration: `${12 + (i % 5) * 2}s`,
  symbol: i % 3 === 0 ? "✦" : "❀",
}));

function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {particles.map((petal, i) => (
        <span key={i} style={{ left: petal.left, animationDelay: petal.delay, animationDuration: petal.duration }}>
          {petal.symbol}
        </span>
      ))}
    </div>
  );
}

function Arrow({ left = false }: { left?: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={left ? "arrow-left" : ""}><path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function PinIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

function BookPage({
  index,
  content,
  onQuote,
}: {
  index: number;
  content: InvitationContent;
  onQuote: () => void;
}) {
  const event = index > 0 && index < 6 ? content.events[index - 1] : null;
  const place = event ? content.places[event.place] : null;

  return (
    <div className="page-surface" style={{ backgroundImage: `url("${asset(content.media.lake)}")` }}>
      <Arch />
      <SceneArt scene={scenes[index]} />
      {index === 0 && (
        <>
          <img className="ganesh" src={asset("ganesh-icon.webp")} alt="" />
          <div className="family-content">
            <div className="invocations">
              {content.invocations.map((line, i) => <span key={i}>{line}</span>)}
            </div>
            <div className="gold-rule" aria-hidden="true">◆</div>
            <p className="welcome">{content.welcome}</p>
            {content.couple.map((person, i) => (
              <div className="person" key={i}>
                {i === 1 && <p className="with">with</p>}
                <p className="script-name">{person.name}</p>
                {person.lines.map((line, j) => <p className="family-line" key={j}>{line}</p>)}
              </div>
            ))}
          </div>
          <div className="elephant elephant-left"><img src={asset("ele-body.webp")} alt="" /><img className="trunk" src={asset("ele-trunk.webp")} alt="" /></div>
          <div className="elephant elephant-right"><img src={asset("ele-body.webp")} alt="" /><img className="trunk" src={asset("ele-trunk.webp")} alt="" /></div>
        </>
      )}
      {event && place && (
        <>
          <div className="event-content">
            <h1>{event.ev}</h1>
            <div className="gold-rule" aria-hidden="true">◆</div>
            <p className="event-date">{event.day}, {event.date}</p>
            {event.times.map((time, i) => (
              <div className="event-time" key={i}>
                {time.label && <span>{time.label}</span>}
                <strong>{time.time}</strong>
              </div>
            ))}
            <p className="venue">{place.venue}</p>
            <p className="address">{place.address.join(", ")}</p>
            <a className="directions" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.map)}`} target="_blank" rel="noopener noreferrer">
              <PinIcon /> Get Directions
            </a>
          </div>
          <img className="people" src={asset(`ppl-${event.scene}-vk-v1.webp`)} alt="" />
          <button className="easel" aria-label="Read the couplet" onClick={onQuote}>
            <img src={asset("easel.webp")} alt="" />
            <span>{event.quote.map((line, i) => <span key={i}>{line}<br /></span>)}</span>
          </button>
        </>
      )}
      {index === 6 && (
        <div className="closing-content">
          <h1>{content.closing.title}</h1>
          <div className="gold-rule" aria-hidden="true">◆</div>
          {content.closing.groups.map((group, i) => <h2 key={i}>{group.join(" · ")}</h2>)}
          {content.closing.calls.map((person, i) => (
            <a className="contact" key={i} href={`tel:${person.phone.replace(/\D/g, "")}`}>
              {person.name}<br /><b>☎ &nbsp;{person.phone}</b>
            </a>
          ))}
        </div>
      )}
      <Petals />
    </div>
  );
}

export default function Home() {
  const [content, setContent] = useState<InvitationContent>(defaultContent);
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [page, setPage] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const touch = useRef<number | null>(null);
  const busy = useRef(false);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const refresh = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        setContent(stored ? parseContent(JSON.parse(stored)) : defaultContent);
      } catch { setContent(defaultContent); }
    };
    refresh();
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  useEffect(() => () => {
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const layers = (artwork.layers.decor as Record<string, Layer[]>).p2;
      [
        ...layers.map((layer) => layer.src),
        "arch-cap.webp", "arch-mid.webp", "arch-foot.webp",
        "ganesh-icon.webp", "ele-body.webp", "ele-trunk.webp",
      ].forEach((name) => {
        const image = new Image();
        image.src = asset(name);
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, []);

  // Warm only the next scene after idle time, instead of fetching all seven pages up front.
  useEffect(() => {
    if (!opened || page >= 6) return;
    const timer = window.setTimeout(() => {
      const next = scenes[page + 1];
      const layers = (artwork.layers.decor as Record<string, Layer[]>)[next] || [];
      layers.forEach((layer) => {
        const image = new Image();
        image.src = asset(layer.src);
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [opened, page]);

  const goTo = useCallback((next: number) => {
    if (!opened || busy.current || next === page || next < 0 || next > 6) return;
    busy.current = true;
    setDirection(next > page ? 1 : -1);
    setLeaving(page);
    setPage(next);
    setQuoteOpen(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    transitionTimer.current = setTimeout(() => {
      setLeaving(null);
      busy.current = false;
    }, reduced ? 0 : 680);
  }, [opened, page]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goTo(page + 1);
      if (event.key === "ArrowLeft") goTo(page - 1);
      if (event.key === "Escape") setQuoteOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, page]);

  function openInvitation() {
    if (opening) return;
    setOpening(true);
    setOpened(true);
    audio.current?.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    window.setTimeout(() => setOpening(false), 800);
  }

  function toggleMusic() {
    if (!audio.current) return;
    if (playing) {
      audio.current.pause();
      setPlaying(false);
    } else {
      audio.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }

  const activeEvent = page > 0 && page < 6 ? content.events[page - 1] : null;
  return (
    <main className="invitation-shell">
      <div
        className={`invitation ${opened ? "is-open" : "is-sealed"} ${opening ? "is-opening" : ""}`}
        onTouchStart={(e) => { touch.current = e.changedTouches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const distance = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(distance) > 55) goTo(page + (distance < 0 ? 1 : -1));
          touch.current = null;
        }}
      >
        <audio ref={audio} src={asset(content.media.music)} loop preload="none" />
        <img className="lake" src={asset(content.media.lake)} alt="" fetchPriority="high" />
        {opened && (
          <div className={`book-stage turn-${direction > 0 ? "forward" : "backward"}`}>
            <div className={`book-page ${leaving !== null ? "page-enter" : "page-rest"}`} key={page}>
              <BookPage index={page} content={content} onQuote={() => setQuoteOpen(true)} />
            </div>
            {leaving !== null && <div className="book-page page-leave" key={`leave-${leaving}`} aria-hidden="true">
              <BookPage index={leaving} content={content} onQuote={() => {}} />
            </div>}
            <div className="nav">
              {page > 0 && <button className="nav-button previous" aria-label="Previous page" onClick={() => goTo(page - 1)}><Arrow left /></button>}
              {page < 6 && <button className="nav-button next" aria-label="Next page" onClick={() => goTo(page + 1)}><Arrow /></button>}
              <button className={`music-button ${playing ? "music-on" : ""}`} aria-label={playing ? "Pause the music" : "Play the music"} onClick={toggleMusic}>
                <span className="equalizer" aria-hidden="true"><i /><i /><i /><i /></span>
              </button>
              <div className="page-dots" aria-label={`Page ${page + 1} of 7`}>
                {scenes.map((_, index) => <button key={index} className={index === page ? "active" : ""} aria-label={`Go to page ${index + 1}`} aria-current={index === page ? "page" : undefined} onClick={() => goTo(index)} />)}
              </div>
              {page < 6 && <button className="page-curl" aria-label="Turn the page" onClick={() => goTo(page + 1)} />}
            </div>
            {quoteOpen && activeEvent && (
              <button className="quote-overlay" onClick={() => setQuoteOpen(false)} aria-label="Close couplet">
                <span>{activeEvent.quote[0]}<br />{activeEvent.quote[1]}</span>
                <small>tap anywhere to close</small>
              </button>
            )}
          </div>
        )}
        {(!opened || opening) && (
          <div className={`cover ${opening ? "cover-opening" : ""}`}>
            <SceneArt scene="p2" />
            <div className="cover-words">
              <p>॥ शुभ विवाह ॥</p>
              <h1><span>{content.first}</span><span>{content.second}</span></h1>
            </div>
            <button className="seal" aria-label="Tap the seal to open the invitation" onClick={openInvitation}>
              <img src={asset(content.media.seal)} alt={`${content.first} and ${content.second}'s wax seal`} />
            </button>
            <p className="cover-hint">Tap the seal to open</p>
            <p className="hashtag">{content.hashtag}</p>
            <Petals />
          </div>
        )}
      </div>
    </main>
  );
}
