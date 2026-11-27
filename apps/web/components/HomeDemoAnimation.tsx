'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import styles from './HomeDemoAnimation.module.css';

type Side = 'left' | 'right';
type ChatMessage = {
  id: string;
  kind: 'text' | 'link';
  side: Side;
  sender: string;
  color: string;
  text?: string;
};

const MESSAGES: ChatMessage[] = [
  {
    id: 'riya-friday',
    kind: 'text',
    side: 'left',
    sender: 'Riya',
    color: '#f0cdbd',
    text: "what's happening friday???",
  },
  {
    id: 'kabir-nothing',
    kind: 'text',
    side: 'left',
    sender: 'Kabir',
    color: '#cbdcc9',
    text: 'nothing yet lol',
  },
  {
    id: 'meera-party',
    kind: 'text',
    side: 'right',
    sender: 'Meera',
    color: '#e2d1f3',
    text: 'party @ mine?',
  },
  { id: 'meera-link', kind: 'link', side: 'right', sender: 'Meera', color: '#e2d1f3' },
  {
    id: 'kabir-signed',
    kind: 'text',
    side: 'left',
    sender: 'Kabir',
    color: '#cbdcc9',
    text: 'signed up! +1 for me 🎸',
  },
  {
    id: 'riya-in',
    kind: 'text',
    side: 'left',
    sender: 'Riya',
    color: '#f0cdbd',
    text: "i'm in too! added my veggie note",
  },
  {
    id: 'arjun-going',
    kind: 'text',
    side: 'right',
    sender: 'Arjun',
    color: '#e8d9af',
    text: "just RSVP'd Going 🥂",
  },
  {
    id: 'riya-saturday',
    kind: 'text',
    side: 'left',
    sender: 'Riya',
    color: '#f0cdbd',
    text: 'see you saturday!!',
  },
  {
    id: 'meera-reminder',
    kind: 'text',
    side: 'right',
    sender: 'Meera',
    color: '#e2d1f3',
    text: 'doors at 7:30 — ring buzzer #12',
  },
  {
    id: 'arjun-cal',
    kind: 'text',
    side: 'left',
    sender: 'Arjun',
    color: '#e8d9af',
    text: 'added to Google Calendar ✓',
  },
  {
    id: 'kabir-ping',
    kind: 'text',
    side: 'left',
    sender: 'Kabir',
    color: '#cbdcc9',
    text: 'got the email + web ping too',
  },
  {
    id: 'riya-way',
    kind: 'text',
    side: 'left',
    sender: 'Riya',
    color: '#f0cdbd',
    text: 'perfect — on my way 🫶',
  },
];

const NOTES: Array<{
  after: number;
  text: string;
  tone: 'noteLime' | 'notePink' | 'noteInk';
  place: 'left' | 'right';
}> = [
  { after: 1, text: 'Plans are taking shape...', tone: 'noteLime', place: 'left' },
  { after: 4, text: "One link. Everyone's invited.", tone: 'noteInk', place: 'right' },
  { after: 6, text: 'Another one on the list!', tone: 'notePink', place: 'left' },
  { after: 8, text: 'No downloads. Just RSVP.', tone: 'noteLime', place: 'right' },
  { after: 10, text: 'Never lose track of a plan.', tone: 'noteInk', place: 'left' },
];

const STEP_MS = 1150;
const RESTART_MS = 2800;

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

function notesFor(count: number) {
  const passed = NOTES.filter((note) => count >= note.after);
  const left = [...passed].reverse().find((note) => note.place === 'left');
  const right = [...passed].reverse().find((note) => note.place === 'right');
  return [left, right].filter((note): note is (typeof NOTES)[number] => Boolean(note));
}

export function HomeDemoAnimation() {
  const [count, setCount] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const sectionRef = useRef<HTMLElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const running = !reduced && visible && tabVisible;
  const visibleMessages = reduced ? MESSAGES : MESSAGES.slice(0, count);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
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
    const onVisibility = () => setTabVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (!running) return;
    const wait = count >= MESSAGES.length ? RESTART_MS : count === 0 ? 700 : STEP_MS;
    const timer = window.setTimeout(() => {
      if (count >= MESSAGES.length) {
        setCount(0);
        setCycle((value) => value + 1);
        return;
      }
      setCount((value) => value + 1);
    }, wait);
    return () => window.clearTimeout(timer);
  }, [running, count]);

  useLayoutEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    thread.scrollTo({
      top: count === 0 ? 0 : thread.scrollHeight,
      behavior: reduced || count === 0 ? 'auto' : 'smooth',
    });
  }, [count, cycle, reduced]);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-label="Illustrative Inviteo group chat"
    >
      <div className={styles.phoneStage}>
        {notesFor(reduced ? MESSAGES.length : count).map((note) => (
          <p
            key={`${cycle}-${note.text}`}
            className={`${styles.note} ${styles[note.tone]} ${note.tone === 'notePink' ? styles.noteFloat : ''}`}
            data-place={note.place}
          >
            <span>
              <NoteArrow />
              {note.text}
            </span>
          </p>
        ))}

        <div className={styles.phone}>
          <div className={styles.screen}>
            <div className={styles.phoneChrome} aria-hidden="true">
              <span className={styles.island} />
              <span>Messages</span>
            </div>

            <div className={styles.thread} ref={threadRef} role="log" aria-live="polite">
              {visibleMessages.map((message) => {
                if (message.kind === 'link') {
                  return (
                    <div key={`${cycle}-${message.id}`} className={`${styles.row} ${styles.right}`}>
                      <div className={styles.stack}>
                        <LinkPreview />
                      </div>
                      <Avatar name={message.sender} color={message.color} />
                    </div>
                  );
                }

                return (
                  <div
                    key={`${cycle}-${message.id}`}
                    className={`${styles.row} ${message.side === 'right' ? styles.right : styles.left}`}
                  >
                    {message.side === 'left' && (
                      <Avatar name={message.sender} color={message.color} />
                    )}
                    <p
                      className={`${styles.bubble} ${
                        message.side === 'right' ? styles.outgoing : styles.incoming
                      }`}
                    >
                      {message.text}
                    </p>
                    {message.side === 'right' && (
                      <Avatar name={message.sender} color={message.color} />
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
        </div>
      </div>
    </section>
  );
}
