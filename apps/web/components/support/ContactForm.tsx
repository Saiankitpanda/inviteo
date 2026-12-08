'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authFetch } from '@/lib/authFetch';
import { trackPublicEvent } from '@/lib/analytics';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

const SUBJECT_OPTIONS = [
  { value: 'support', label: 'General Inquiry' },
  { value: 'technical', label: 'Technical Support' },
  { value: 'bug', label: 'Report a Bug' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'other', label: 'Other' },
] as const;

type SubjectValue = (typeof SUBJECT_OPTIONS)[number]['value'];

const MAX_NAME = 80;
const MAX_EMAIL = 200;
const MAX_SUBJECT = 160;
const MAX_MESSAGE = 4000;
const MIN_MESSAGE = 20;

function validateField(name: string, email: string, subject: string, message: string) {
  const errors: Record<string, string> = {};
  if (!name.trim()) errors.name = 'Please enter your name.';
  if (!email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = 'That email address doesn\u2019t look right.';
  }
  if (!subject) errors.subject = 'Please choose a subject.';
  if (!message.trim()) {
    errors.message = `Please describe the issue (at least ${MIN_MESSAGE} characters).`;
  } else if (message.trim().length < MIN_MESSAGE) {
    errors.message = `Please add a little more detail (at least ${MIN_MESSAGE} characters).`;
  }
  return errors;
}

/**
 * Contact form for the /contact page. Submits to the existing support-ticket
 * API; the success state is shown only after the server confirms durable
 * storage. Never requests passwords or tokens.
 */
export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState<SubjectValue>('support');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const nextErrors = validateField(name, email, subject, message);
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await authFetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'contact',
          category: subject,
          name: name.trim().slice(0, MAX_NAME),
          email: email.trim().slice(0, MAX_EMAIL),
          subject: message.trim().slice(0, MAX_SUBJECT), // route uses a short subject derived from the message
          message: message.trim().slice(0, MAX_MESSAGE),
          hp: honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not send your message. Please try again.');
      }
      setTicketId(data.ticket?.id || null);
      setMessage('');
      trackPublicEvent('contact_submitted', { category: subject });
    } catch (err: any) {
      setError(err.message || 'Network error — please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (ticketId) {
    return (
      <Card className="p-6 sm:p-8">
        <div className="py-4 space-y-4 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-success/15 text-success flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-serif font-bold">Message received</h2>
            <p className="mt-1 text-sm text-muted">
              Your message has been saved to our support queue. We&apos;ll reply to{' '}
              <strong className="text-foreground">{email}</strong>.
            </p>
          </div>
          <p className="text-xs text-muted">
            Reference ID:{' '}
            <code className="font-mono text-foreground bg-canvas px-2 py-1 rounded-lg select-all">
              {ticketId}
            </code>
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-2">
            <Button variant="secondary" onClick={() => setTicketId(null)}>
              Send another message
            </Button>
            <Link href="/" className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-ink text-paper text-xs font-bold hover:opacity-90 transition-opacity">
              Back to inviteo
            </Link>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-declined/40 bg-declined/10 px-4 py-3 text-xs font-medium text-declined"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            {error}
          </p>
        )}

        {/* Honeypot — hidden from humans; bots that fill it are rejected server-side. */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="contact-website">Leave this field empty</label>
          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <Input
          label="Full Name"
          placeholder="How should we address you?"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name}
          required
          maxLength={MAX_NAME}
          autoComplete="name"
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          required
          maxLength={MAX_EMAIL}
          autoComplete="email"
        />

        <div className="space-y-1.5">
          <label
            htmlFor="contact-subject"
            className="text-xs font-semibold text-muted uppercase tracking-wider"
          >
            Subject
          </label>
          <select
            id="contact-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value as SubjectValue)}
            className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl border bg-surface/50 dark:bg-surface/20 text-foreground text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 ${
              fieldErrors.subject ? 'border-declined' : 'border-border'
            }`}
          >
            {SUBJECT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {fieldErrors.subject && (
            <span className="text-xs text-declined font-medium">{fieldErrors.subject}</span>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-message"
            className="text-xs font-semibold text-muted uppercase tracking-wider"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={MAX_MESSAGE}
            placeholder={`Tell us what you need help with — at least ${MIN_MESSAGE} characters. Include the event link or an error message if you have one.`}
            className={`w-full px-4 py-2.5 rounded-xl border bg-surface/50 dark:bg-surface/20 text-foreground text-sm placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 ${
              fieldErrors.message ? 'border-declined' : 'border-border'
            }`}
          />
          <div className="flex items-center justify-between gap-2">
            {fieldErrors.message ? (
              <span className="text-xs text-declined font-medium">{fieldErrors.message}</span>
            ) : (
              <span className="text-xs text-muted">Never include passwords or login codes.</span>
            )}
            <span className="text-[11px] text-muted shrink-0">
              {message.length}/{MAX_MESSAGE}
            </span>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          isLoading={submitting}
          className="w-full min-h-[44px]"
        >
          {submitting ? 'Sending…' : 'Send Message'}
        </Button>

        <p className="text-xs text-muted leading-relaxed">
          Your message is stored in our support queue and reviewed by the inviteo team. We never
          ask for account passwords or authentication tokens.
        </p>
      </form>
    </Card>
  );
}
