'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authFetch } from '@/lib/authFetch';
import { CheckCircle2, LifeBuoy } from 'lucide-react';

export default function SupportPage() {
  const [category, setCategory] = useState<'support' | 'bug' | 'privacy' | 'abuse'>('support');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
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

  return (
    <div className="max-w-xl mx-auto py-8 space-y-6">
      <Card className="p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
            <LifeBuoy className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">Support &amp; Help Desk</h1>
            <p className="text-xs text-muted">Tickets are saved directly to our support queue.</p>
          </div>
        </div>

        {ticketId ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              Ticket Submitted
            </div>
            <p className="text-xs text-muted">
              Reference ID: <code className="font-mono text-foreground">{ticketId}</code>
            </p>
            <Button variant="secondary" size="sm" onClick={() => setTicketId(null)}>
              Submit Another Ticket
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-sm"
              >
                <option value="support">General Support</option>
                <option value="bug">Bug Report</option>
                <option value="privacy">Privacy Request</option>
                <option value="abuse">Report Abuse</option>
              </select>
            </div>

            <Input
              label="Your name"
              placeholder="How should we address you?"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Your Email (for reply)"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Subject"
              placeholder="Brief summary..."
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
                placeholder="Describe your question or issue..."
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 text-foreground text-sm"
              />
            </div>

            <Button type="submit" variant="primary" isLoading={submitting} className="w-full min-h-[44px]">
              Submit Support Ticket
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
