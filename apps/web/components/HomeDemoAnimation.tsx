'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import styles from './HomeDemoAnimation.module.css';

type Side = 'left' | 'right';
type Bubble =
  | { kind: 'text'; side: Side; sender: string; color: string; text: string; delay: number }
  | { kind: 'link'; side: Side; sender: string; color: string; delay: number }
  | { kind: 'typing'; side: Side; sender: string; color: string; delay: number };

type Scene = {
  label: string;
  status: string;
  bubbles: Bubble[];
};

const SCENES: Scene[] = [
  {
    label: 'Friday plans',
    status: 'Meera shared the invite',
    bubbles: [
      {
        kind: 'text',
        side: 'left',
        sender: 'Riya',
        color: '#f0cdbd',
        text: "what's happening friday???",
        delay: 0,
      },
      {
        kind: 'text',
        side: 'left',
        sender: 'Kabir',
        color: '#cbdcc9',
        text: 'nothing yet lol',
        delay: 0.55,
      },
      {
        kind: 'text',
        side: 'right',
        sender: 'Meera',
        color: '#e2d1f3',
        text: 'party @ mine?',
        delay: 1.1,
      },
      { kind: 'link', side: 'right', sender: 'Meera', color: '#e2d1f3', delay: 1.65 },
      { kind: 'typing', side: 'left', sender: 'Riya', color: '#f0cdbd', delay: 2.35 },
    ],
  },
  {
    label: 'Everyone RSVPs',
    status: '4/4 friends signed up · Going',
    bubbles: [
      {
        kind: 'text',
        side: 'left',
        sender: 'Kabir',
        color: '#cbdcc9',
        text: 'signed up! +1 for me 🎸',
        delay: 0,
      },
      {
        kind: 'text',
        side: 'left',
        sender: 'Riya',
        color: '#f0cdbd',
        text: "i'm in too! added my veggie note",
        delay: 0.55,
      },
      {
        kind: 'text',
        side: 'right',
        sender: 'Arjun',
        color: '#e8d9af',
        text: "just RSVP'd Going 🥂",
        delay: 1.1,
      },
      { kind: 'link', side: 'right', sender: 'Meera', color: '#e2d1f3', delay: 1.65 },
      {
        kind: 'text',
        side: 'left',
        sender: 'Riya',
        color: '#f0cdbd',
        text: 'see you saturday!!',
        delay: 2.25,
      },
    ],
  },
  {
    label: 'Reminders land',
    status: 'Email · Web · Calendar synced',
    bubbles: [
      {
        kind: 'text',
        side: 'right',
        sender: 'Meera',
        color: '#e2d1f3',
        text: '📣 Reminder: doors at 7:30 — ring buzzer #12',
        delay: 0,
      },
      { kind: 'link', side: 'right', sender: 'Meera', color: '#e2d1f3', delay: 0.7 },
      {
        kind: 'text',
        side: 'left',
        sender: 'Arjun',
        color: '#e8d9af',
        text: 'added to Google Calendar ✓',
        delay: 1.35,
      },
      {
        kind: 'text',
        side: 'left',
        sender: 'Kabir',
        color: '#cbdcc9',
        text: 'got the email + web ping too',
        delay: 1.9,
      },
      {
        kind: 'text',
        side: 'left',
        sender: 'Riya',
        color: '#f0cdbd',
        text: 'perfect — on my way 🫶',
        delay: 2.45,
      },
    ],
  },
];

function Avatar({ name, color }: { name: string; color: string }) {
  return (
    <span className={styles.avatar} style={{ backgroundColor: color }} aria-hidden="true">
      {name[0]}
    </span>
  );
}

function LinkPreview() {
  return (
    <Link href="/sample?theme=rooftop-sunset" className={styles.linkCard}>
      <div className={styles.linkHero} aria-hidden="true">
        <span className={styles.linkBrand}>inviteo.app</span>
        <strong>Rooftop Supper</strong>
        <span>Sat · 7:30 PM · Indiranagar</span>
      </div>
      <div className={styles.linkMeta}>
        <span className={styles.linkIcon}>🎉</span>
        <div>
          <p>RSVP to Rooftop Supper</p>
          <small>inviteo</small>
        </div>
        <span className={styles.viewBtn}>View</span>
      </div>
    </Link>
  );
}

const SCENE_NOTES: Array<
  Array<{
    text: string;
    tone: 'noteLime' | 'notePink' | 'noteInk';
    place: 'left' | 'right';
    slot: 'a' | 'b';
  }>
> = [
  [
    { text: 'Plans are taking shape...', tone: 'noteLime', place: 'left', slot: 'a' },
    { text: "One link. Everyone's invited.", tone: 'noteInk', place: 'right', slot: 'b' },
  ],
  [
    { text: 'Another one on the list!', tone: 'notePink', place: 'left', slot: 'a' },
    { text: 'No downloads. Just RSVP.', tone: 'noteLime', place: 'right', slot: 'b' },
  ],
  [
    { text: 'Never lose track of a plan.', tone: 'noteInk', place: 'left', slot: 'a' },
    { text: 'Reminders, without the chase.', tone: 'notePink', place: 'right', slot: 'b' },
  ],
];

function NoteArrow() {
  return (
    <svg className={styles.noteArrow} viewBox="0 0 42 16" aria-hidden="true">
      <path
        d="M1 8h32M28 2l8 6-8 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HomeDemoAnimation() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const sectionRef = useRef<HTMLElement | null>(null);
  const active = playing && visible && !reduced && !scrolling && !hovered && tabVisible;
  const scene = SCENES[index];

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReduced(query.matches);
      if (query.matches) setPlaying(false);
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!sectionRef.current) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.25));
      },
      { threshold: [0, 0.25] },
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    const onScroll = () => {
      setScrolling(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setScrolling(false), 220);
    };
    const onVisibility = () => setTabVisible(!document.hidden);
    onVisibility();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % SCENES.length), 7000);
    return () => window.clearTimeout(timer);
  }, [active, index]);

  const navigate = (next: number) => {
    setPlaying(false);
    setIndex((next + SCENES.length) % SCENES.length);
  };

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-label="Illustrative Inviteo iMessage conversation"
      data-running={active}
    >
      <header className={styles.header}>
        <span className={styles.eyebrow}>MORE THAN AN INVITE</span>
        <h2 className={styles.title}>Share in a natural conversation</h2>
        <p className={styles.subtitle}>
          Drop the invite into chat — guests RSVP from the link, no app install needed.
        </p>
        <span className={styles.demoNotice}>
          <Sparkles size={12} aria-hidden="true" /> {scene.label} · Illustrative demo
        </span>
      </header>

      <div className={styles.stage}>
        {SCENE_NOTES[index].map((note) => (
          <p
            key={`${index}-${note.text}`}
            className={`${styles.note} ${styles[note.tone]} ${note.tone === 'notePink' ? styles.noteFloat : ''}`}
            data-place={note.place}
            data-slot={note.slot}
          >
            <span>
              <NoteArrow />
              {note.text}
            </span>
          </p>
        ))}

        <div className={styles.phoneColumn}>
          <div
            className={styles.phone}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setHovered(true);
            }}
            onPointerLeave={() => setHovered(false)}
            onFocusCapture={() => setPlaying(false)}
          >
            <div className={styles.phoneChrome} aria-hidden="true">
              <span className={styles.notch} />
              <span>Messages</span>
            </div>

            <div className={styles.thread} role="log" aria-live="polite">
              {scene.bubbles.map((bubble, i) => {
                const key = `${index}-${i}-${bubble.kind}`;
                if (bubble.kind === 'typing') {
                  return (
                    <div
                      key={key}
                      className={`${styles.row} ${styles.left}`}
                      style={{ ['--arrive-delay' as string]: `${bubble.delay}s` }}
                      data-enter={active}
                    >
                      <Avatar name={bubble.sender} color={bubble.color} />
                      <div className={`${styles.bubble} ${styles.incoming} ${styles.typing}`}>
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                  );
                }

                if (bubble.kind === 'link') {
                  return (
                    <div
                      key={key}
                      className={`${styles.row} ${styles.right}`}
                      style={{ ['--arrive-delay' as string]: `${bubble.delay}s` }}
                      data-enter={active}
                    >
                      <div className={styles.stack}>
                        <LinkPreview />
                      </div>
                      <Avatar name={bubble.sender} color={bubble.color} />
                    </div>
                  );
                }

                return (
                  <div
                    key={key}
                    className={`${styles.row} ${bubble.side === 'right' ? styles.right : styles.left}`}
                    style={{ ['--arrive-delay' as string]: `${bubble.delay}s` }}
                    data-enter={active}
                  >
                    {bubble.side === 'left' && <Avatar name={bubble.sender} color={bubble.color} />}
                    <p
                      className={`${styles.bubble} ${
                        bubble.side === 'right' ? styles.outgoing : styles.incoming
                      }`}
                    >
                      {bubble.text}
                    </p>
                    {bubble.side === 'right' && (
                      <Avatar name={bubble.sender} color={bubble.color} />
                    )}
                  </div>
                );
              })}
            </div>

            <div className={styles.composer} aria-hidden="true">
              <span className={styles.plus}>+</span>
              <span className={styles.inputFake}>iMessage</span>
            </div>
          </div>

          <p className={styles.status}>{scene.status}</p>

          <footer className={styles.footer}>
            <div className={styles.progress} aria-label={`Scene ${index + 1} of ${SCENES.length}`}>
              {SCENES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show scene ${i + 1}`}
                  aria-current={i === index ? 'step' : undefined}
                  onClick={() => navigate(i)}
                  className={i === index ? styles.current : ''}
                >
                  <span />
                </button>
              ))}
            </div>
            <div className={styles.controls}>
              <button type="button" onClick={() => navigate(0)} aria-label="Replay conversation">
                <RotateCcw size={15} />
              </button>
              <button type="button" onClick={() => navigate(index - 1)} aria-label="Previous scene">
                <ArrowLeft size={15} />
              </button>
              {!reduced && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause conversation' : 'Play conversation'}
                >
                  {playing ? <Pause size={14} /> : <Play size={14} />}
                  {playing ? 'Pause' : 'Play'}
                </button>
              )}
              <button type="button" onClick={() => navigate(index + 1)} aria-label="Next scene">
                <ArrowRight size={15} />
              </button>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
