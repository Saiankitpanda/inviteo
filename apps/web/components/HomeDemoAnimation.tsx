'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, CheckCheck, Smile, Paperclip, Mic, Sparkles, CalendarCheck2 } from 'lucide-react';

interface DemoStep {
  id: number;
  label: string;
  sender: string;
  senderColor?: string;
  side: 'left' | 'right' | 'center';
  time: string;
  message: string;
  card?: {
    title: string;
    date: string;
    venue: string;
    rsvpCount: string;
  };
}

const DEMO_STEPS: DemoStep[] = [
  {
    id: 1,
    label: 'Weekend Plans',
    sender: 'Riya',
    senderColor: '#fb7185',
    side: 'left',
    time: '8:10 PM',
    message: 'Are we still doing rooftop dinner this Saturday? Someone drop an invite 😅',
  },
  {
    id: 2,
    label: 'Host Opens Inviteo',
    sender: 'Arjun (You)',
    side: 'right',
    time: '8:11 PM',
    message: 'On it! Generating a Candlelit Supper theme + dietary question in Inviteo AI.',
  },
  {
    id: 3,
    label: 'Inviteo AI Design',
    sender: 'Inviteo AI',
    senderColor: '#a78bfa',
    side: 'left',
    time: '8:11 PM',
    message: '✨ Draft ready: "Saturday Rooftop Supper" • Dress code, menu & opaque RSVP link.',
  },
  {
    id: 4,
    label: 'Invite Shared',
    sender: 'Arjun (You)',
    side: 'right',
    time: '8:12 PM',
    message: 'Here is the link — tap to RSVP right in your browser:',
    card: {
      title: 'Saturday Rooftop Supper',
      date: 'Sat, 8:00 PM IST',
      venue: 'Indiranagar Terrace',
      rsvpCount: '1 Going',
    },
  },
  {
    id: 5,
    label: 'Guests RSVP',
    sender: 'Meera & Kabir',
    senderColor: '#38bdf8',
    side: 'left',
    time: '8:13 PM',
    message: '🎉 Going (+1) — Bringing mango cheesecake! Submitted our dietary notes.',
    card: {
      title: 'Saturday Rooftop Supper',
      date: 'Sat, 8:00 PM IST',
      venue: 'Indiranagar Terrace',
      rsvpCount: '4 Going • 1 Maybe',
    },
  },
  {
    id: 6,
    label: 'Calendar Synced',
    sender: 'System',
    side: 'center',
    time: '8:14 PM',
    message: '📅 Added to Google Calendar & Apple Calendar (.ics) • Venue directions unlocked',
  },
  {
    id: 7,
    label: 'Event Room Live',
    sender: 'System',
    side: 'center',
    time: '8:15 PM',
    message: '🎶 Event Room is live — Spotify playlist, polls & shared album active!',
  },
];

export function HomeDemoAnimation() {
  const [activeIndex, setActiveIndex] = useState(3);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    if (mq.matches) setIsPlaying(false);

    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) setIsPlaying(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => setIsVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isPlaying || !isVisible || prefersReducedMotion) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [isPlaying, isVisible, prefersReducedMotion]);

  const visibleMessages = DEMO_STEPS.slice(Math.max(0, activeIndex - 2), activeIndex + 1);

  return (
    <section
      ref={containerRef}
      aria-label="Interactive WhatsApp demonstration"
      className="max-w-2xl mx-auto space-y-3"
    >
      {/* Explicit Demo Notice */}
      <div className="flex items-center justify-between px-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          Illustrative Demo — Not live customer messages
        </span>
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-border bg-surface text-foreground text-xs font-medium hover:border-primary/50"
        >
          {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>
      </div>

      {/* WhatsApp-Style Phone Chat Frame */}
      <div className="rounded-3xl overflow-hidden border border-black/15 dark:border-white/15 shadow-2xl">
        {/* WhatsApp Top Bar */}
        <div className="bg-[#075e54] dark:bg-[#202c33] text-white px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/brand/icon.svg"
              alt="Weekend Crew"
              className="w-9 h-9 rounded-full bg-white/15 p-1 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-bold leading-tight truncate">Weekend Crew 🎉</p>
              <p className="text-[11px] text-white/75 truncate">Riya, Arjun, Meera, Kabir, Inviteo AI</p>
            </div>
          </div>
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider">
            Demo
          </span>
        </div>

        {/* WhatsApp Chat Wallpaper Area */}
        <div
          className="px-3 sm:px-5 py-4 min-h-[290px] flex flex-col justify-end gap-2.5 bg-[#efeae2] dark:bg-[#0b141a]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(128, 128, 128, 0.12) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          {visibleMessages.map((item) => {
            if (item.side === 'center') {
              return (
                <div key={item.id} className="flex justify-center my-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#fff8c5] dark:bg-[#182229] text-[#54656f] dark:text-[#aebac1] text-[11px] font-medium shadow-sm text-center">
                    <CalendarCheck2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    {item.message}
                  </span>
                </div>
              );
            }

            const isRight = item.side === 'right';
            return (
              <div
                key={item.id}
                className={`flex ${isRight ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`relative max-w-[86%] sm:max-w-[78%] rounded-2xl px-3.5 py-2 shadow-sm text-left ${
                    isRight
                      ? 'bg-[#d9fdd3] dark:bg-[#005c4b] text-[#111b21] dark:text-[#e9edef] rounded-tr-sm'
                      : 'bg-white dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] rounded-tl-sm'
                  }`}
                >
                  {!isRight && (
                    <p
                      className="text-[11px] font-bold mb-0.5"
                      style={{ color: item.senderColor || '#00a884' }}
                    >
                      {item.sender}
                    </p>
                  )}

                  <p className="text-[13px] leading-snug">{item.message}</p>

                  {item.card && (
                    <div className="mt-2 rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/25">
                      <div className="flex items-center gap-2.5 p-2">
                        <img
                          src="/assets/covers/festival.svg"
                          alt="Invite preview"
                          className="w-12 h-12 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] uppercase tracking-wider opacity-70 font-semibold">
                            inviteo.app
                          </p>
                          <p className="text-xs font-bold truncate">{item.card.title}</p>
                          <p className="text-[11px] opacity-80 truncate">
                            {item.card.date} • {item.card.venue}
                          </p>
                        </div>
                      </div>
                      <div className="px-2.5 py-1.5 bg-black/5 dark:bg-white/5 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-[11px] font-semibold">
                        <span className="text-emerald-700 dark:text-emerald-300">
                          {item.card.rsvpCount}
                        </span>
                        <span className="opacity-75">Tap to RSVP →</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-1 mt-1 text-[10px] opacity-70">
                    <span>{item.time}</span>
                    {isRight && (
                      <CheckCheck className="w-3.5 h-3.5 text-[#53bdeb]" aria-hidden="true" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* WhatsApp Bottom Composer Bar */}
        <div className="bg-[#f0f2f5] dark:bg-[#202c33] px-3 py-2 flex items-center gap-2 border-t border-black/10 dark:border-white/10">
          <Smile className="w-5 h-5 text-[#54656f] dark:text-[#8696a0] shrink-0" />
          <Paperclip className="w-5 h-5 text-[#54656f] dark:text-[#8696a0] shrink-0" />
          <div className="flex-1 px-3 py-1.5 rounded-full bg-white dark:bg-[#2a3942] text-xs text-[#54656f] dark:text-[#8696a0]">
            Message Weekend Crew...
          </div>
          <div className="w-8 h-8 rounded-full bg-[#00a884] text-white flex items-center justify-center shrink-0">
            <Mic className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Interactive Step Pills */}
      <div className="flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto pb-1">
        {DEMO_STEPS.map((step, idx) => (
          <button
            key={step.id}
            type="button"
            onClick={() => {
              setActiveIndex(idx);
              setIsPlaying(false);
            }}
            className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
              idx === activeIndex
                ? 'bg-[#00a884] text-white'
                : 'bg-black/5 dark:bg-white/5 text-muted hover:text-foreground'
            }`}
          >
            {idx + 1}. {step.label}
          </button>
        ))}
      </div>
    </section>
  );
}
