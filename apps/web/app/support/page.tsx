'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authFetch } from '@/lib/authFetch';
import { CheckCircle2, Clock3, Mail } from 'lucide-react';
import { LEGAL_CONFIG } from '@/lib/legalConfig';

const CATEGORY_OPTIONS = [
  { value: 'support', label: 'General Support', hint: 'Questions about using inviteo' },
  { value: 'bug', label: 'Bug Report', hint: 'Something is broken or behaving oddly' },
  { value: 'privacy', label: 'Privacy Request', hint: 'Access, export or delete my data' },
  { value: 'abuse', label: 'Report Abuse', hint: 'Unsafe content or behaviour' },
] as const;

type Category = (typeof CATEGORY_OPTIONS)[number]['value'];

export default function SupportPage() {
  const [category, setCategory] = useState<Category>('support');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Please tell us your name.';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'That email address doesn\u2019t look right.';
    }
    if (!subject.trim()) next.subject = 'A short subject helps us route your ticket.';
    if (!message.trim() || message.trim().length < 10) {
      next.message = 'Please describe the issue (at least 10 characters).';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await authFetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, name, email, subject, message }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Could not submit ticket');
      setTicketId(data.ticket.id);
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const activeCategory = CATEGORY_OPTIONS.find((c) => c.value === category);

  return (
    <div className="max-w-5xl mx-auto py-8 sm:py-12">
      <header className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
          ✶ Support
        </p>
        <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-foreground leading-[1.08]">
          We&apos;re here to help.
        </h1>
        <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
          Every ticket is saved to our support queue with a reference ID so we can follow up —
          from the inviteo brand, never a personal address.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8 items-start">
        <Card className="p-6 sm:p-8">
          {ticketId ? (
            <div className="py-6 space-y-4 text-center">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-success/15 text-success flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-serif font-bold text-foreground">Ticket received</h2>
                <p className="mt-1 text-sm text-muted">
                  We&apos;ll reply to {email || 'the address on your account'} as soon as we can.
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
                  Submit another ticket
                </Button>
                <Button variant="primary" onClick={() => window.history.back()}>
                  Back to what I was doing
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-declined/40 bg-declined/10 px-4 py-3 text-xs font-medium text-declined"
                >
                  {error}
                </p>
              )}

              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold text-muted uppercase tracking-wider">
                  What is this about?
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CATEGORY_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setCategory(option.value)}
                      aria-pressed={category === option.value}
                      className={`text-left rounded-xl border px-4 py-3 transition-colors ${
                        category === option.value
                          ? 'border-foreground bg-canvas'
                          : 'border-border bg-surface hover:border-foreground/60'
                      }`}
                    >
                      <span className="block text-xs font-bold text-foreground">{option.label}</span>
                      <span className="mt-0.5 block text-[11px] text-muted">{option.hint}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your name"
                  placeholder="How should we address you?"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  error={fieldErrors.name}
                  required
                />
                <Input
                  label="Your email (for replies)"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={fieldErrors.email}
                />
              </div>

              <Input
                label="Subject"
                placeholder="Brief summary of the issue…"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                error={fieldErrors.subject}
                required
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="support-message"
                  className="text-xs font-semibold text-muted uppercase tracking-wider"
                >
                  Details
                </label>
                <textarea
                  id="support-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Tell us what happened for “${activeCategory?.label ?? 'this issue'}”. Include invitation links or error messages if you have them.`}
                  className={`w-full px-4 py-2.5 rounded-xl border bg-surface/50 text-foreground text-sm placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-focus/40 ${
                    fieldErrors.message ? 'border-declined' : 'border-border'
                  }`}
                />
                {fieldErrors.message && (
                  <span className="text-xs text-declined font-medium">{fieldErrors.message}</span>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                isLoading={submitting}
                className="w-full min-h-[44px]"
              >
                Submit Support Ticket
              </Button>
            </form>
          )}
        </Card>

        <aside className="space-y-4">
          <div className="glass p-5 space-y-3">
            <Clock3 className="w-5 h-5 text-foreground" aria-hidden="true" />
            <p className="text-sm font-bold text-foreground">What happens next?</p>
            <ol className="list-decimal pl-4 text-xs text-muted space-y-1.5 leading-relaxed">
              <li>Your ticket is saved instantly with a reference ID.</li>
              <li>Our team reviews it, usually within a day.</li>
              <li>You get a reply at the address you provided.</li>
            </ol>
          </div>
          <div className="glass p-5 space-y-3">
            <Mail className="w-5 h-5 text-foreground" aria-hidden="true" />
            <p className="text-sm font-bold text-foreground">Prefer email?</p>
            <p className="text-xs text-muted leading-relaxed">
              Write to{' '}
              <a
                className="underline underline-offset-2 hover:text-foreground"
                href={`mailto:${LEGAL_CONFIG.contactEmail}`}
              >
                {LEGAL_CONFIG.contactEmail}
              </a>
              . For urgent safety issues, use the{' '}
              <a className="underline underline-offset-2 hover:text-foreground" href="/report">
                Report abuse
              </a>{' '}
              form instead.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
