'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCheck, MoreHorizontal, Plus } from 'lucide-react';
import { InviteCardRenderer, type InvitePreviewData } from '@/components/InviteCardRenderer';
import {
  SOCIAL_GROUP_NAME,
  SOCIAL_HOST_ID,
  SOCIAL_INVITE,
  SOCIAL_TIMELINE_END_MS,
  groupStack,
  inviteReactions,
  personById,
  revealedSteps,
  showTyping,
  type SocialPerson,
  type SocialStep,
} from '@/lib/socialShowcase';
import styles from './HomeDemoAnimation.module.css';

const DESIGN_WIDTH = 320;

/** Phone push-notification preview: slides onto the demo phone right after
 *  Myra's RSVP message, then dismisses. Reduced motion shows it statically. */
const NOTIF_AT_MS = 7000;
const NOTIF_END_MS = 10400;

const NOTES: Array<{
  after: number;
  text: string;
  tone: 'noteLime' | 'notePink' | 'noteInk';
  place: 'left' | 'right';
}> = [
  { after: 1, text: 'Plans are taking shape...', tone: 'noteLime', place: 'left' },
  { after: 4, text: "One link. Everyone's invited.", tone: 'noteInk', place: 'right' },
  { after: 6, text: 'Another one on the list!', tone: 'notePink', place: 'left' },
  { after: 7, text: 'No downloads. Just RSVP.', tone: 'noteLime', place: 'right' },
  { after: 7, text: 'Never lose track of a plan.', tone: 'noteInk', place: 'left' },
];

function NoteArrow() {
  return (
    <svg className={styles.noteArrow} viewBox="0 0 42 16" aria-hidden="true">
      <path d="M1 8h32M28 2l8 6-8 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function notesFor(count: number) {
  const passed = NOTES.filter((note) => count >= note.after);
  const left = [...passed].reverse().find((note) => note.place === 'left');
  const right = [...passed].reverse().find((note) => note.place === 'right');
  return [left, right].filter((note): note is (typeof NOTES)[number] => Boolean(note));
}

function bubbleCount(steps: SocialStep[]) {
  return steps.filter((step) => step.type === 'message' || step.type === 'existing-invitation').length;
}

function Face({
  person,
  className,
  decorative = false,
}: {
  person: SocialPerson;
  className: string;
  decorative?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className={className} aria-hidden="true">
        {person.name.slice(0, 1)}
      </span>
    );
  }
  return (
    <img
      className={className}
      src={person.avatar}
      alt={decorative ? '' : `${person.name} portrait`}
      width={512}
      height={512}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function ScaledInvitation({ onOpen }: { onOpen: () => void }) {
  const slotRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState({ scale: 0.58, height: 300 });

  useLayoutEffect(() => {
    const slot = slotRef.current;
    const card = cardRef.current;
    if (!slot || !card) return;
    const measure = () => {
      const scale = Math.min(1, slot.clientWidth / DESIGN_WIDTH);
      setBox({ scale, height: Math.ceil(card.offsetHeight * scale) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(slot);
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <div>
      <div ref={slotRef} className={styles.inviteSlot} style={{ height: box.height }}>
        <div className={styles.scaler} style={{ transform: `scale(${box.scale})` }}>
          <button
            type="button"
            className={styles.inviteHit}
            onClick={onOpen}
            aria-haspopup="dialog"
            aria-label="Open the Rooftop Supper invitation"
          >
            <div ref={cardRef}>
              <InviteCardRenderer data={SOCIAL_INVITE} />
            </div>
          </button>
        </div>
      </div>
      <button type="button" className={styles.openInvite} onClick={onOpen}>
        Open invitation
      </button>
    </div>
  );
}

function InvitationDialog({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const nodes = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])'),
      ).filter((node) => !node.hasAttribute('disabled'));
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [onClose]);

  return createPortal(
    <div className={styles.backdrop} onMouseDown={onClose}>
      <div
        ref={panelRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label="Rooftop Supper invitation"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={styles.modalBar}>
          <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
            Close
          </button>
        </div>
        <div className={styles.modalCard}>
          <InviteCardRenderer data={SOCIAL_INVITE satisfies InvitePreviewData} />
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Bubble({
  step,
  showName,
  reactions,
  onOpen,
}: {
  step: Extract<SocialStep, { type: 'message' | 'existing-invitation' }>;
  showName: boolean;
  reactions: string[];
  onOpen: () => void;
}) {
  const person = personById(step.senderId);
  const outgoing = person.id === SOCIAL_HOST_ID;
  return (
    <div className={`${styles.row} ${outgoing ? styles.outgoingRow : styles.incomingRow}`}>
      {!outgoing && <Face person={person} className={styles.avatar} />}
      <div className={styles.bubbleWrap}>
        {showName && !outgoing && <p className={styles.name}>{person.name}</p>}
        {step.type === 'message' ? (
          <p className={`${styles.bubble} ${outgoing ? styles.outgoing : styles.incoming}`}>{step.text}</p>
        ) : (
          <>
            <ScaledInvitation onOpen={onOpen} />
            {reactions.length > 0 && (
              <div className={styles.reactions} aria-label="Reactions">
                {reactions.map((emoji) => (
                  <span key={emoji}>{emoji}</span>
                ))}
              </div>
            )}
          </>
        )}
        <p className={styles.meta}>
          <span>{step.time}</span>
          {outgoing && <CheckCheck size={12} aria-label="Read" />}
        </p>
      </div>
    </div>
  );
}

export function HomeDemoAnimation() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const elapsedRef = useRef(0);
  const stickRef = useRef(true);
  const [elapsed, setElapsed] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [open, setOpen] = useState(false);
  const running = !reduced && visible && tabVisible && !open;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduced) {
      elapsedRef.current = SOCIAL_TIMELINE_END_MS;
      setElapsed(SOCIAL_TIMELINE_END_MS);
    }
  }, [reduced]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.35)),
      { threshold: [0, 0.35] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (!running || elapsedRef.current >= SOCIAL_TIMELINE_END_MS) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsedRef.current = Math.min(SOCIAL_TIMELINE_END_MS, elapsedRef.current + (now - last));
      last = now;
      setElapsed(elapsedRef.current);
      if (elapsedRef.current < SOCIAL_TIMELINE_END_MS) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  const steps = revealedSteps(reduced ? SOCIAL_TIMELINE_END_MS : elapsed);
  const reactions = inviteReactions(reduced ? SOCIAL_TIMELINE_END_MS : elapsed);
  const typing = !reduced && showTyping(elapsed);

  useLayoutEffect(() => {
    const thread = threadRef.current;
    if (!thread || !stickRef.current) return;
    thread.scrollTo({ top: thread.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  }, [steps.length, typing, reactions.length, reduced]);

  const close = () => setOpen(false);

  const captions = notesFor(bubbleCount(steps));
  const showBanner = reduced || (elapsed >= NOTIF_AT_MS && elapsed < NOTIF_END_MS);

  return (
    <section ref={sectionRef} className={styles.section} aria-label="Illustrative Inviteo group chat, the weekend crew">
      <div className={styles.stage}>
        <div className={styles.notes}>
          {captions.map((note) => (
            <p key={note.text} className={`${styles.note} ${styles[note.tone]}`} data-place={note.place}>
              <span>
                <NoteArrow />
                {note.text}
              </span>
            </p>
          ))}
        </div>
        <div className={styles.rig}>
        <div className={styles.phone}>
          <div className={styles.faceBack} aria-hidden="true" />
          <div className={`${styles.face} ${styles.faceLeft}`} aria-hidden="true" />
          <div className={`${styles.face} ${styles.faceRight}`} aria-hidden="true" />
          <div className={`${styles.face} ${styles.faceTop}`} aria-hidden="true" />
          <div className={`${styles.face} ${styles.faceBottom}`} aria-hidden="true" />
          <div className={styles.faceFront}>
          <div className={styles.screen}>
            <div className={styles.chrome} aria-hidden="true">
              <span className={styles.island} />
            </div>
            {showBanner && (
              <div className={styles.notifBanner} aria-hidden="true">
                <img src="/assets/brand/icon.svg" alt="" className={styles.notifIcon} />
                <div className={styles.notifBody}>
                  <p className={styles.notifMeta}>
                    <strong>inviteo</strong> · now
                  </p>
                  <p className={styles.notifTitle}>Myra replied Going 🎉</p>
                  <p className={styles.notifText}>Rooftop Supper · Sat 7:30 PM</p>
                </div>
              </div>
            )}
            <header className={styles.header}>
              <div className={styles.stack} aria-hidden="true">
                {groupStack().map((person) => (
                  <Face key={person.id} person={person} decorative className={styles.stackFace} />
                ))}
              </div>
              <div>
                <h2>{SOCIAL_GROUP_NAME}</h2>
                <p>Illustrative chat</p>
              </div>
              <button type="button" className={styles.more} disabled aria-label="More, demo only">
                <MoreHorizontal size={18} />
              </button>
            </header>
            <div
              ref={threadRef}
              className={styles.thread}
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              onScroll={(event) => {
                const node = event.currentTarget;
                stickRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 28;
              }}
            >
              {steps.map((step, index) => {
                if (step.type === 'reaction' || step.type === 'typing') return null;
                const previous = steps
                  .slice(0, index)
                  .reverse()
                  .find((item) => item.type === 'message' || item.type === 'existing-invitation');
                const showName = !previous || previous.senderId !== step.senderId;
                return (
                  <Bubble
                    key={`${step.type}-${step.atMs}`}
                    step={step}
                    showName={showName}
                    reactions={step.type === 'existing-invitation' ? reactions : []}
                    onOpen={() => setOpen(true)}
                  />
                );
              })}
              {typing && (
                <div className={`${styles.row} ${styles.outgoingRow}`}>
                  <p className={`${styles.bubble} ${styles.outgoing} ${styles.typing}`} aria-label="Ishaan is typing">
                    <span />
                    <span />
                    <span />
                  </p>
                </div>
              )}
            </div>
            <form className={styles.composer} aria-label="Demo composer. Messages are not sent." onSubmit={(event) => event.preventDefault()}>
              <button type="button" disabled aria-label="Add, demo only">
                <Plus size={16} />
              </button>
              <input className={styles.field} readOnly placeholder="Message" aria-label="Message, demo only" />
            </form>
          </div>
          </div>
        </div>
        </div>
      </div>
      {open && <InvitationDialog onClose={close} />}
    </section>
  );
}
