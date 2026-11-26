'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Sparkles, CalendarCheck2 } from 'lucide-react';

interface DemoStep {
  id: number;
  label: string;
  sender: string;
  side: 'left' | 'right' | 'center';
  time: string;
  message: string;
  offsetClass?: string;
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
    side: 'left',
    time: '8:10 PM',
    offsetClass: 'ml-0 sm:ml-2',
    message: 'Are we still doing rooftop dinner this Saturday? Someone drop an invite 😅',
  },
  {
    id: 2,
    label: 'Host Opens Inviteo',
    sender: 'Arjun',
    side: 'right',
    time: '8:11 PM',
    offsetClass: 'mr-0 sm:mr-4',
    message: 'On it! Generating a Candlelit Supper theme + dietary question in Inviteo AI.',
  },
  {
    id: 3,
    label: 'Inviteo AI Design',
    sender: 'Inviteo AI',
    side: 'left',
    time: '8:11 PM',
    offsetClass: 'ml-2 sm:ml-8',
    message: '✨ Draft ready: "Saturday Rooftop Supper" • Dress code, menu & private link.',
  },
  {
    id: 4,
    label: 'Invite Shared',
    sender: 'Arjun',
    side: 'right',
    time: '8:12 PM',
    offsetClass: 'mr-1 sm:mr-2',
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
    side: 'left',
    time: '8:13 PM',
    offsetClass: 'ml-1 sm:ml-6',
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
    sender: 'Calendar',
    side: 'center',
    time: '8:14 PM',
    message: 'Added to Google Calendar & Apple Calendar (.ics) • Venue directions unlocked',
  },
  {
    id: 7,
    label: 'Event Room Live',
    sender: 'Event Room',
    side: 'center',
    time: '8:15 PM',
    message: 'Event Room is live — Spotify playlist, polls & shared album active!',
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
      aria-label="Interactive iMessage demonstration"
      className="max-w-2xl mx-auto space-y-4 bg-transparent"
    >
      {/* Subtle Demo Header (Transparent) */}
      <div className="flex items-center justify-between px-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          Illustrative Demo — Not live customer messages
        </span>
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-border/60 bg-transparent text-foreground text-xs font-medium hover:border-primary/50"
        >
          {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          {isPlaying ? 'Pause' : 'Play'}
        </button>
      </div>

      {/* Transparent iMessage Thread */}
      <div className="px-2 sm:px-4 py-2 min-h-[260px] flex flex-col justify-end gap-3 bg-transparent">
        {visibleMessages.map((item) => {
          if (item.side === 'center') {
            return (
              <div key={item.id} className="flex justify-center my-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border/50 bg-black/5 dark:bg-white/10 backdrop-blur-md text-muted text-[11px] font-medium text-center">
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
              className={`flex flex-col ${isRight ? 'items-end' : 'items-start'} ${item.offsetClass || ''}`}
            >
              {!isRight && (
                <span className="text-[11px] font-medium text-muted ml-3 mb-0.5">
                  {item.sender}
                </span>
              )}

              <div
                className={`relative max-w-[85%] sm:max-w-[74%] px-4 py-2.5 shadow-sm text-left ${
                  isRight
                    ? 'bg-[#007AFF] text-white rounded-[22px] rounded-br-[6px]'
                    : 'bg-[#E9E9EB] dark:bg-[#262629] text-[#111111] dark:text-[#f5f5f7] rounded-[22px] rounded-bl-[6px]'
                }`}
              >
                <p className="text-[14px] leading-snug">{item.message}</p>

                {item.card && (
                  <div
                    className={`mt-2.5 rounded-2xl overflow-hidden border ${
                      isRight
                        ? 'border-white/25 bg-white/15'
                        : 'border-black/10 dark:border-white/15 bg-white/70 dark:bg-black/30'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 p-2.5">
                      <img
                        src="/assets/covers/festival.svg"
                        alt="Invite preview"
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] uppercase tracking-wider opacity-75 font-semibold">
                          inviteo.app
                        </p>
                        <p className="text-xs font-bold truncate">{item.card.title}</p>
                        <p className="text-[11px] opacity-85 truncate">
                          {item.card.date} • {item.card.venue}
                        </p>
                      </div>
                    </div>
                    <div
                      className={`px-3 py-1.5 border-t flex items-center justify-between text-[11px] font-semibold ${
                        isRight ? 'border-white/20' : 'border-black/10 dark:border-white/10'
                      }`}
                    >
                      <span>{item.card.rsvpCount}</span>
                      <span className="opacity-80">Tap to RSVP →</span>
                    </div>
                  </div>
                )}
              </div>

              <span className="text-[10px] text-muted mt-1 px-2">
                {isRight ? `Delivered • ${item.time}` : item.time}
              </span>
            </div>
          );
        })}
      </div>

      {/* Step Pills */}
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
                ? 'bg-[#007AFF] text-white'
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
