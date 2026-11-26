'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, Sparkles, UserPlus } from 'lucide-react';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import styles from './HomeDemoAnimation.module.css';

type Bubble =
  | { kind: 'text'; from: 'them' | 'me'; name: string; text: string; time: string }
  | { kind: 'system'; text: string }
  | { kind: 'invite'; from: 'me'; name: string; time: string; caption: string };

type Scene = {
  title: string;
  status: string;
  bubbles: Bubble[];
};

const SCENES: Scene[] = [
  {
    title: 'Saturday Club',
    status: 'Meera is typing…',
    bubbles: [
      { kind: 'text', from: 'them', name: 'Riya', text: 'guys, Saturday dinner is still on right? 👀', time: '8:10 PM' },
      { kind: 'text', from: 'them', name: 'Arjun', text: 'yes! someone pick a spot and send the invite', time: '8:10 PM' },
      { kind: 'text', from: 'me', name: 'Meera', text: 'on it — making a rooftop supper card now', time: '8:11 PM' },
      { kind: 'system', text: 'Meera added Kabir to the conversation' },
      { kind: 'text', from: 'me', name: 'Meera', text: 'Kabir, you in? dropping the invite link 👇', time: '8:11 PM' },
      {
        kind: 'invite',
        from: 'me',
        name: 'Meera',
        time: '8:11 PM',
        caption: 'inviteo.app/i/rooftop · Tap to RSVP',
      },
    ],
  },
  {
    title: 'Saturday Club',
    status: '4 people signed up',
    bubbles: [
      { kind: 'text', from: 'them', name: 'Kabir', text: 'signed up! +1 for me, bringing the guitar 🎸', time: '8:12 PM' },
      { kind: 'text', from: 'them', name: 'Riya', text: "i'm in too — added veggie preference in the invite", time: '8:12 PM' },
      { kind: 'text', from: 'them', name: 'Arjun', text: 'just RSVP’d Going — putting drinks on the list 🥂', time: '8:13 PM' },
      { kind: 'text', from: 'me', name: 'Meera', text: '4/4 signed up!! see everyone Saturday at 7:30 🎉', time: '8:13 PM' },
      {
        kind: 'invite',
        from: 'me',
        name: 'Meera',
        time: '8:13 PM',
        caption: 'Live RSVP · 4 Going',
      },
    ],
  },
  {
    title: 'Saturday Club',
    status: 'Reminders & calendar live',
    bubbles: [
      { kind: 'text', from: 'them', name: 'Arjun', text: 'added to Google Calendar — directions are clear', time: '8:14 PM' },
      { kind: 'text', from: 'them', name: 'Kabir', text: 'dropped songs in the shared playlist 🎶', time: '8:14 PM' },
      { kind: 'system', text: 'Meera scheduled a reminder · email + web notification' },
      { kind: 'text', from: 'me', name: 'Meera', text: 'updates & menu are live in the event room!', time: '8:15 PM' },
      { kind: 'text', from: 'them', name: 'Riya', text: 'this is gonna be such a good night 🫶', time: '8:15 PM' },
    ],
  },
];

export function HomeDemoAnimation() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [composeStep, setComposeStep] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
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
      { threshold: [0, 0.25] }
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
    setComposeStep(0);
  }, [index]);

  useEffect(() => {
    if (!active) return;
    if (composeStep < scene.bubbles.length) {
      const timer = window.setTimeout(() => setComposeStep((s) => s + 1), composeStep === 0 ? 350 : 900);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % SCENES.length), 4200);
    return () => window.clearTimeout(timer);
  }, [active, composeStep, index, scene.bubbles.length]);

  useEffect(() => {
    if (!threadRef.current) return;
    threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [composeStep, index]);

  const navigate = (next: number) => {
    setPlaying(false);
    setIndex((next + SCENES.length) % SCENES.length);
  };

  const visibleBubbles = reduced ? scene.bubbles : scene.bubbles.slice(0, composeStep);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-label="Illustrative Inviteo iMessage conversation"
      data-running={active}
    >
      <header className={styles.header}>
        <span className={styles.eyebrow}>NATURAL GROUP CHAT · SHARE THE INVITE</span>
        <h2 className={styles.heading}>Chat like iMessage. Add friends. Send the link.</h2>
        <p className={styles.subhead}>
          Illustrative demo — Meera adds Kabir, drops an inviteo link, and everyone RSVPs in the same thread.
        </p>
      </header>

      <div
        className={styles.phone}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
        onFocusCapture={() => setPlaying(false)}
      >
        <div className={styles.notch} aria-hidden="true" />
        <div className={styles.chatHeader}>
          <div className={styles.avatars} aria-hidden="true">
            <span style={{ background: '#f0cdbd' }}>R</span>
            <span style={{ background: '#e2d1f3' }}>M</span>
            <span style={{ background: '#e8d9af' }}>A</span>
            <span style={{ background: '#cbdcc9' }}>K</span>
          </div>
          <div className={styles.chatMeta}>
            <strong>{scene.title}</strong>
            <span>{scene.status}</span>
          </div>
          <span className={styles.addHint} title="Add person">
            <UserPlus size={16} aria-hidden="true" />
          </span>
        </div>

        <div ref={threadRef} className={styles.thread} role="log" aria-live="polite">
          {visibleBubbles.map((bubble, i) => {
            if (bubble.kind === 'system') {
              return (
                <div key={`${index}-sys-${i}`} className={styles.system} data-enter={active}>
                  {bubble.text}
                </div>
              );
            }

            if (bubble.kind === 'invite') {
              return (
                <div
                  key={`${index}-invite-${i}`}
                  className={`${styles.row} ${styles.me}`}
                  data-enter={active}
                >
                  <div className={styles.stack}>
                    <span className={styles.name}>{bubble.name}</span>
                    <div className={`${styles.bubble} ${styles.blue} ${styles.inviteBubble}`}>
                      <p className={styles.inviteCaption}>{bubble.caption}</p>
                      <div className={styles.inviteCard}>
                        <EventPreview3D
                          title="Rooftop Supper"
                          description="Sat · 7:30 PM · Indiranagar"
                          startAt="2026-12-12T19:30:00+05:30"
                          accentColor="#3f513b"
                          textColor="#fff4d9"
                          coverImage="/assets/covers/dinner.svg"
                          href="/sample?theme=rooftop-sunset"
                          actionLabel="Open invite"
                        />
                      </div>
                    </div>
                    <time className={styles.time}>{bubble.time} · Delivered</time>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={`${index}-msg-${i}`}
                className={`${styles.row} ${bubble.from === 'me' ? styles.me : styles.them}`}
                data-enter={active}
              >
                <div className={styles.stack}>
                  <span className={styles.name}>{bubble.name}</span>
                  <p className={`${styles.bubble} ${bubble.from === 'me' ? styles.blue : styles.gray}`}>
                    {bubble.text}
                  </p>
                  <time className={styles.time}>{bubble.time}</time>
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.composer} aria-hidden="true">
          <span className={styles.plus}>+</span>
          <div className={styles.composerField}>
            <Sparkles size={12} />
            iMessage · invite link ready
          </div>
          <span className={styles.send}>↑</span>
        </div>
      </div>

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
    </section>
  );
}
