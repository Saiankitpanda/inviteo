'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarCheck2, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import styles from './HomeDemoAnimation.module.css';

type Sender = 'Riya' | 'Meera' | 'Arjun' | 'Kabir';
interface DemoMessage {
  sender: Sender;
  time: string;
  text: string;
  invite?: boolean;
  reaction?: string;
}

const PEOPLE: Record<Sender, { initial: string; color: string }> = {
  Riya: { initial: 'R', color: '#f0cdbd' },
  Meera: { initial: 'M', color: '#e2d1f3' },
  Arjun: { initial: 'A', color: '#e8d9af' },
  Kabir: { initial: 'K', color: '#cbdcc9' },
};

const MESSAGES: DemoMessage[] = [
  { sender: 'Riya', time: '8:10 PM', text: 'guys, saturday dinner is still happening right? 👀' },
  { sender: 'Meera', time: '8:10 PM', text: 'only if someone brings dessert this time 😭' },
  { sender: 'Arjun', time: '8:11 PM', text: "I'll sort the food. wait, made us a little invite." },
  { sender: 'Arjun', time: '8:11 PM', text: 'here you go, all the details are in here', invite: true },
  { sender: 'Kabir', time: '8:12 PM', text: "okay this is actually sick. i'm in ✨", reaction: '🙌' },
  { sender: 'Riya', time: '8:12 PM', text: 'just said yes! can we do a veggie option too?' },
  { sender: 'Arjun', time: '8:13 PM', text: "of courseee. add your choice in the invite, i'll check there." },
  { sender: 'Meera', time: '8:13 PM', text: "added it to my calendar. see you guys!" },
  { sender: 'Kabir', time: '8:14 PM', text: "i'm making the playlist. send songs in the event room 🎶" },
];

function Avatar({ sender }: { sender: Sender }) {
  return <span aria-hidden="true" className={styles.avatar} style={{ backgroundColor: PEOPLE[sender].color }}>{PEOPLE[sender].initial}</span>;
}

export function HomeDemoAnimation() {
  // Start at the shared invite so a first-time visitor immediately sees the product.
  const [index, setIndex] = useState(3);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [typing, setTyping] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const active = playing && visible && !reduced && !hovered;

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
    if (!sectionRef.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => setVisible(entries[0]?.isIntersecting ?? true), { threshold: 0.2 });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!active) {
      setTyping(false);
      return;
    }
    const last = index === MESSAGES.length - 1;
    const delay = MESSAGES[index].invite ? 4600 : last ? 3500 : 1900;
    const typingTimer = last ? undefined : window.setTimeout(() => setTyping(true), delay);
    const advanceTimer = window.setTimeout(() => {
      setTyping(false);
      setIndex((i) => (i + 1) % MESSAGES.length);
    }, delay + (last ? 0 : 650));
    return () => {
      if (typingTimer !== undefined) window.clearTimeout(typingTimer);
      window.clearTimeout(advanceTimer);
    };
  }, [active, index]);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    // Scroll only the contained transcript, never the surrounding homepage.
    thread.scrollTo({ top: thread.scrollHeight, behavior: 'auto' });
  }, [index, typing, reduced]);

  const navigate = (next: number) => {
    setPlaying(false);
    setTyping(false);
    setIndex(Math.min(MESSAGES.length - 1, Math.max(0, next)));
  };
  const toggle = () => {
    if (index === MESSAGES.length - 1 && !playing) setIndex(0);
    setTyping(false);
    setPlaying((p) => !p);
  };

  return (
    <section ref={sectionRef} className={styles.section} aria-label="Illustrative Inviteo group conversation">
      <header className={styles.header}>
        <div className={styles.identity}>
          <div className={styles.roomIcon} aria-hidden="true">✳</div>
          <div>
            <h2 className={styles.roomName}>The Saturday Club</h2>
            <p className={styles.members}>Riya, Meera, Arjun &amp; Kabir</p>
          </div>
        </div>
        <div className={styles.avatars} aria-hidden="true">
          {(Object.keys(PEOPLE) as Sender[]).map((sender) => <Avatar key={sender} sender={sender} />)}
        </div>
      </header>
      <div className={styles.demoNotice}><Sparkles size={13} aria-hidden="true" /> Illustrative demo · Not live customer messages</div>

      <div
        className={styles.thread}
        ref={threadRef}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onFocusCapture={() => setPlaying(false)}
        onPointerDown={() => setPlaying(false)}
        aria-label="Example conversation transcript"
        tabIndex={0}
      >
        <div className={styles.dateDivider}><span>Saturday plans</span></div>
        <div className={styles.messages}>
          {MESSAGES.slice(0, index + 1).map((message, i) => {
            const mine = message.sender === 'Arjun';
            const sameSender = MESSAGES[i - 1]?.sender === message.sender;
            return (
              <div key={i} className={`${styles.messageRow} ${mine ? styles.outgoing : ''} ${sameSender ? styles.continued : ''}`}>
                {!mine && <div className={styles.avatarSlot}>{!sameSender && <Avatar sender={message.sender} />}</div>}
                <div className={styles.messageBody}>
                  {!sameSender && <span className={styles.sender}>{message.sender}</span>}
                  <div className={styles.bubble}>{message.text}</div>
                  {message.invite && (
                    <div className={styles.attachment}>
                      <span className={styles.sharedLabel}><Sparkles size={12} aria-hidden="true" /> Made with Inviteo</span>
                      <EventPreview3D
                        title="Rooftop Supper"
                        description="Saturday · 7:30 PM · Indiranagar"
                        startAt="2026-12-12T19:30:00+05:30"
                        accentColor="#3f513b"
                        textColor="#fff4d9"
                        href="/sample"
                        actionLabel="Open invite"
                      />
                      <span className={styles.attachmentHint}>Sample invitation · opens in your browser</span>
                      {index >= 4 && <span className={styles.reaction}>❤️ 🙌 <span>2</span></span>}
                    </div>
                  )}
                  {message.reaction && <span className={styles.reaction}>{message.reaction}</span>}
                  <time className={styles.time}>{message.time}</time>
                </div>
              </div>
            );
          })}
          {index >= 7 && <div className={styles.milestone}><CalendarCheck2 size={14} aria-hidden="true" /> Calendar added · Example activity</div>}
          {typing && index < MESSAGES.length - 1 && (
            <div className={styles.typing} aria-hidden="true">
              <Avatar sender={MESSAGES[index + 1].sender} />
              <span className={styles.dots}><i /><i /><i /></span>
              <span>{MESSAGES[index + 1].sender} is typing</span>
            </div>
          )}
        </div>
      </div>

      <footer className={styles.footer}>
        <div className={styles.progress} aria-label={`Message ${index + 1} of ${MESSAGES.length}`}>
          {MESSAGES.map((_, i) => <span key={i} className={i <= index ? styles.progressActive : ''} />)}
        </div>
        <div className={styles.controls}>
          <span className={styles.counter}>{index + 1} / {MESSAGES.length}</span>
          <button type="button" className={styles.iconButton} onClick={() => navigate(0)} aria-label="Restart conversation"><RotateCcw size={16} /></button>
          <button type="button" className={styles.iconButton} onClick={() => navigate(index - 1)} disabled={index === 0} aria-label="Previous message"><ArrowLeft size={16} /></button>
          {!reduced && <button type="button" className={styles.playButton} onClick={toggle} aria-label={playing ? 'Pause conversation' : 'Play conversation'}>{playing ? <Pause size={14} /> : <Play size={14} />}{playing ? 'Pause' : 'Play'}</button>}
          <button type="button" className={styles.iconButton} onClick={() => navigate(index + 1)} disabled={index === MESSAGES.length - 1} aria-label="Next message"><ArrowRight size={16} /></button>
        </div>
      </footer>
    </section>
  );
}
