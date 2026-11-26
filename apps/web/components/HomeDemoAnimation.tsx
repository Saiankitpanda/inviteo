'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarCheck2, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import styles from './HomeDemoAnimation.module.css';

type Sender = 'Riya' | 'Meera' | 'Arjun' | 'Kabir';
type Message = { sender: Sender; text: string; time: string };
type Scene = {
  messages: [Message, Message, Message, Message];
  status: string;
  signedUp: Sender[];
};

const PEOPLE: Record<Sender, string> = {
  Riya: '#f0cdbd',
  Meera: '#e2d1f3',
  Arjun: '#e8d9af',
  Kabir: '#cbdcc9',
};

const SCENES: Scene[] = [
  {
    messages: [
      { sender: 'Riya', text: "guys, Saturday dinner is still on right? 👀", time: '8:10 PM' },
      { sender: 'Arjun', text: "yes! someone just pick a spot and send the invite", time: '8:10 PM' },
      { sender: 'Meera', text: "on it! made us a Rooftop Supper card — tap to RSVP 👇", time: '8:11 PM' },
      { sender: 'Kabir', text: "oooh love this, opening it right now ✨", time: '8:11 PM' },
    ],
    status: 'Meera shared the invite · 1/4 signed up',
    signedUp: ['Meera'],
  },
  {
    messages: [
      { sender: 'Kabir', text: "signed up! +1 for me, bringing acoustic guitar 🎸", time: '8:12 PM' },
      { sender: 'Riya', text: "i'm in too! added my veggie preference in the invite", time: '8:12 PM' },
      { sender: 'Arjun', text: "just RSVP'd Going — putting drinks on the list 🥂", time: '8:13 PM' },
      { sender: 'Meera', text: "4/4 signed up!! see everyone Saturday at 7:30 🎉", time: '8:13 PM' },
    ],
    status: '4/4 friends signed up · Going',
    signedUp: ['Meera', 'Kabir', 'Riya', 'Arjun'],
  },
  {
    messages: [
      { sender: 'Arjun', text: "added to my calendar, directions are super clear", time: '8:14 PM' },
      { sender: 'Kabir', text: "dropping songs in the shared playlist right now 🎶", time: '8:14 PM' },
      { sender: 'Meera', text: "updates & menu are live in the event room!", time: '8:15 PM' },
      { sender: 'Riya', text: "this is gonna be such a good night 🫶", time: '8:15 PM' },
    ],
    status: '4 Going · Calendar & Room Live',
    signedUp: ['Meera', 'Kabir', 'Riya', 'Arjun'],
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
  const sectionRef = useRef<HTMLElement | null>(null);
  const active = playing && visible && !reduced && !scrolling && !hovered && tabVisible;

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
    if (typeof IntersectionObserver === 'undefined') { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.25));
    }, { threshold: [0, 0.25] });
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
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % SCENES.length), 6500);
    return () => window.clearTimeout(timer);
  }, [active, index]);

  const navigate = (next: number) => {
    setPlaying(false);
    setIndex((next + SCENES.length) % SCENES.length);
  };

  return (
    <section ref={sectionRef} className={styles.section} aria-label="Illustrative Inviteo group conversation" data-running={active}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>THE SATURDAY CLUB · GROUP CHAT</span>
        <span className={styles.demoNotice}><Sparkles size={12} aria-hidden="true" /> Riya, Meera, Arjun &amp; Kabir · Illustrative demo</span>
      </header>
      <div className={styles.stage} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(true); }} onPointerLeave={() => setHovered(false)} onFocusCapture={() => setPlaying(false)}>
        {SCENES[index].messages.map((message, i) => (
          <div key={`${index}-${i}`} className={`${styles.message} ${styles[`slot${i}`]}`} data-enter={active}>
            <div className={styles.avatar} aria-hidden="true" style={{ backgroundColor: PEOPLE[message.sender] }}>{message.sender[0]}</div>
            <div className={styles.messageContent}>
              <div className={styles.sender}>{message.sender}</div>
              <p className={`${styles.bubble} ${message.sender === 'Meera' ? styles.hostBubble : ''}`}>{message.text}</p>
              <time className={styles.time}>
                {message.time} {message.sender === 'Meera' ? '· ✓✓' : ''}
              </time>
            </div>
          </div>
        ))}
        <div className={styles.invite} data-delayed={index === 0 ? 'true' : 'false'} data-enter={active && index === 0}>
          <span className={styles.sharedLabel}>A LITTLE INVITE, A LOT OF MEMORIES</span>
          <EventPreview3D title="Rooftop Supper" description="Saturday · 7:30 PM · Indiranagar" startAt="2026-12-12T19:30:00+05:30" accentColor="#3f513b" textColor="#fff4d9" href="/sample?theme=rooftop-sunset" actionLabel="Open invite" />
          <div className={styles.signups} aria-label="Friends signed up">
            {(['Meera', 'Kabir', 'Riya', 'Arjun'] as Sender[]).map((person) => {
              const joined = SCENES[index].signedUp.includes(person);
              return (
                <span
                  key={person}
                  className={`${styles.signupChip} ${joined ? styles.signupJoined : ''}`}
                  style={joined ? { backgroundColor: PEOPLE[person] } : undefined}
                  title={`${person}: ${joined ? 'Signed up' : 'Pending'}`}
                >
                  {person[0]}
                </span>
              );
            })}
          </div>
          <span className={styles.status}>{index === 2 ? <CalendarCheck2 size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />} {SCENES[index].status}</span>
        </div>
      </div>
      <footer className={styles.footer}>
        <div className={styles.progress} aria-label={`Scene ${index + 1} of ${SCENES.length}`}>
          {SCENES.map((_, i) => <button key={i} type="button" aria-label={`Show scene ${i + 1}`} aria-current={i === index ? 'step' : undefined} onClick={() => navigate(i)} className={i === index ? styles.current : ''}><span /></button>)}
        </div>
        <div className={styles.controls}>
          <button type="button" onClick={() => navigate(0)} aria-label="Replay conversation"><RotateCcw size={15} /></button>
          <button type="button" onClick={() => navigate(index - 1)} aria-label="Previous scene"><ArrowLeft size={15} /></button>
          {!reduced && <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause conversation' : 'Play conversation'}>{playing ? <Pause size={14} /> : <Play size={14} />}{playing ? 'Pause' : 'Play'}</button>}
          <button type="button" onClick={() => navigate(index + 1)} aria-label="Next scene"><ArrowRight size={15} /></button>
        </div>
      </footer>
    </section>
  );
}
