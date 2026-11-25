'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { authFetch } from '@/lib/authFetch';
import { useAuth } from '@/lib/context/AuthContext';
import { Trash2, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function AccountDeletePage() {
  const { user } = useAuth();
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmed) {
      setError('Please confirm that you understand this action.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await authFetch('/api/users/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Request failed');
      setRequestId(data.requestId);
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
          <div className="w-10 h-10 rounded-xl bg-red-500/15 text-red-500 flex items-center justify-center">
            <Trash2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">Account Deletion</h1>
            <p className="text-xs text-muted">Request permanent deletion of your account and personal data.</p>
          </div>
        </div>

        {!user ? (
          <div className="space-y-3">
            <p className="text-sm text-muted">Please sign in to verify your identity before requesting account deletion.</p>
            <Link href="/login">
              <Button variant="primary" className="min-h-[44px]">Sign In</Button>
            </Link>
          </div>
        ) : requestId ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              Deletion Request Recorded
            </div>
            <p className="text-xs text-muted">
              Request ID: <code className="font-mono text-foreground">{requestId}</code>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">Reason (Optional)</label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional feedback..."
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 text-foreground text-sm"
              />
            </div>
            <label className="flex items-start gap-2.5 cursor-pointer text-xs text-muted">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 rounded border-border"
              />
              <span>I understand that my profile, hosted events, and personal data will be scheduled for permanent deletion.</span>
            </label>
            <Button type="submit" variant="primary" isLoading={submitting} className="w-full min-h-[44px]">
              Request Account Deletion
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
