'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authFetch } from '@/lib/authFetch';
import { ShieldAlert, CheckCircle2, Info } from 'lucide-react';

const REASONS = [
  { value: 'spam', label: 'Spam', emoji: '📨' },
  { value: 'harassment', label: 'Harassment', emoji: '🚫' },
  { value: 'impersonation', label: 'Impersonation', emoji: '🎭' },
  { value: 'inappropriate', label: 'Inappropriate content', emoji: '⚠️' },
  { value: 'privacy', label: 'Privacy violation', emoji: '🔒' },
  { value: 'other', label: 'Something else', emoji: '❓' },
] as const;

export default function ReportAbusePage() {
  const [targetUrl, setTargetUrl] = useState('');
  const [reason, setReason] = useState<string>('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    if (!reason) next.reason = 'Choose the reason that best fits.';
    if (!message.trim() || message.trim().length < 10) {
      next.message = 'Please describe what happened (at least 10 characters).';
    }
    if (!confirm) next.confirm = 'Please confirm the report is truthful.';
    if (
      targetUrl.trim() &&
      !/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(targetUrl.trim())
    ) {
      next.targetUrl = 'That doesn\u2019t look like a valid link.';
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
        body: JSON.stringify({
          category: 'abuse',
          targetUrl,
          subject: subject || reason,
          message,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Could not submit report');
      setTicketId(data.ticket.id);
      setTargetUrl('');
      setReason('');
      setSubject('');
      setMessage('');
      setConfirm(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 sm:py-12">
      <header className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full bg-pink px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
          ✶ Report abuse
        </p>
        <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-foreground leading-[1.08]">
          Something&apos;s not right?
        </h1>
        <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
          Report spam, harassment, impersonation or unsafe content. Every report goes straight to
          our moderation queue with a reference ID, and our{' '}
          <a className="underline underline-offset-2 hover:text-foreground" href="/legal/guidelines">
            Community Guidelines
          </a>{' '}
          explain what we remove and why.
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
                <h2 className="text-xl font-serif font-bold text-foreground">Report recorded</h2>
                <p className="mt-1 text-sm text-muted">
                  Our moderation team will review it. We only reach out if we need more context.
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
                  Submit another report
                </Button>
                <Button variant="primary" onClick={() => window.history.back()}>
                  Back to safety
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
                  What are you reporting?
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {REASONS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setReason(item.value)}
                      aria-pressed={reason === item.value}
                      className={`text-left rounded-xl border px-3 py-3 transition-colors ${
                        reason === item.value
                          ? 'border-foreground bg-canvas'
                          : 'border-border bg-surface hover:border-foreground/60'
                      }`}
                    >
                      <span className="block text-base" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="mt-1 block text-xs font-bold text-foreground">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
                {fieldErrors.reason && (
                  <span className="text-xs text-declined font-medium">{fieldErrors.reason}</span>
                )}
              </fieldset>

              <Input
                label="Invitation or content link (optional)"
                placeholder="https://www.inviteo.me/i/…"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                error={fieldErrors.targetUrl}
                helperText="Paste the exact link so our team can look at the same thing you saw."
              />

              <Input
                label="Summary (optional)"
                placeholder="e.g., Harassing messages in the event room"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="report-message"
                  className="text-xs font-semibold text-muted uppercase tracking-wider"
                >
                  Details
                </label>
                <textarea
                  id="report-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What happened? Include names, messages and anything that helps us review fairly."
                  className={`w-full px-4 py-2.5 rounded-xl border bg-surface/50 text-foreground text-sm placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-focus/40 ${
                    fieldErrors.message ? 'border-declined' : 'border-border'
                  }`}
                />
                {fieldErrors.message && (
                  <span className="text-xs text-declined font-medium">{fieldErrors.message}</span>
                )}
              </div>

              <label className="flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirm}
                  onChange={(e) => setConfirm(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--lime)]"
                />
                <span className="text-xs text-muted leading-relaxed">
                  I confirm this report is truthful and made in good faith. False or abusive
                  reports can result in account restrictions.
                </span>
              </label>
              {fieldErrors.confirm && (
                <span className="text-xs text-declined font-medium">{fieldErrors.confirm}</span>
              )}

              <Button
                type="submit"
                variant="primary"
                isLoading={submitting}
                className="w-full min-h-[44px]"
              >
                Submit Abuse Report
              </Button>
            </form>
          )}
        </Card>

        <aside className="space-y-4">
          <div className="glass p-5 space-y-3">
            <ShieldAlert className="w-5 h-5 text-pink" aria-hidden="true" />
            <p className="text-sm font-bold text-foreground">What we do with reports</p>
            <ul className="list-disc pl-4 text-xs text-muted space-y-1.5 leading-relaxed">
              <li>Every report is reviewed by a human moderator.</li>
              <li>We remove content that breaks the guidelines.</li>
              <li>Repeat or serious violations can suspend an account.</li>
              <li>You&apos;ll get a reference ID to follow up with.</li>
            </ul>
          </div>
          <div className="glass p-5 space-y-3">
            <Info className="w-5 h-5 text-foreground" aria-hidden="true" />
            <p className="text-sm font-bold text-foreground">Immediate danger?</p>
            <p className="text-xs text-muted leading-relaxed">
              If someone is in immediate danger, contact your local emergency services first —
              then report here so we can act on the account.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
