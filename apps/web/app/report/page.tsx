'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authFetch } from '@/lib/authFetch';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function ReportAbusePage() {
  const [targetUrl, setTargetUrl] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await authFetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: 'abuse',
          targetUrl,
          subject: subject || 'Abuse Report',
          message,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Could not submit report');
      setTicketId(data.ticket.id);
      setTargetUrl('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-8">
      <Card className="p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">Report Abuse</h1>
            <p className="text-xs text-muted">Report spam, harassment, or unsafe event content.</p>
          </div>
        </div>

        {ticketId ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              Report Recorded
            </div>
            <p className="text-xs text-muted">
              Reference ID: <code className="font-mono text-foreground">{ticketId}</code>
            </p>
            <Button variant="secondary" size="sm" onClick={() => setTicketId(null)}>
              Submit another report
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
            <Input
              label="Invitation or Content URL (Optional)"
              placeholder="https://.../i/..."
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
            />
            <Input
              label="Reason"
              placeholder="e.g., Spam, harassment, impersonation"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">Details</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Provide context so our moderation team can review..."
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 text-foreground text-sm"
              />
            </div>
            <Button type="submit" variant="primary" isLoading={submitting} className="w-full min-h-[44px]">
              Submit Abuse Report
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
