'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { authFetch } from '@/lib/authFetch';
import { useAuth } from '@/lib/context/AuthContext';
import { ShieldCheck, Calendar, Users, LifeBuoy } from 'lucide-react';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await authFetch('/api/admin/overview');
        const json = await res.json();
        if (!json.success) throw new Error(json.error || 'Access denied');
        setData(json);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (user) {
      load();
    } else {
      setLoading(false);
    }
  }, [user]);

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="w-7 h-7 text-primary" />
        <div>
          <h1 className="text-2xl font-serif font-bold text-foreground">Internal Administration</h1>
          <p className="text-xs text-muted">Live Firestore metrics and support/abuse queue.</p>
        </div>
      </div>

      {loading ? (
        <Card className="p-8 text-center text-sm text-muted">Loading admin overview...</Card>
      ) : error || !data ? (
        <Card className="p-6 text-sm text-red-500">{error || 'Sign in with an administrator account to view.'}</Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-5 flex items-center gap-3">
              <Calendar className="w-6 h-6 text-primary" />
              <div>
                <p className="text-xs text-muted">Events (sampled ≤100)</p>
                <p className="text-2xl font-bold text-foreground">{data.metrics.eventsCount}</p>
              </div>
            </Card>
            <Card className="p-5 flex items-center gap-3">
              <Users className="w-6 h-6 text-primary" />
              <div>
                <p className="text-xs text-muted">Users (sampled ≤100)</p>
                <p className="text-2xl font-bold text-foreground">{data.metrics.usersCount}</p>
              </div>
            </Card>
            <Card className="p-5 flex items-center gap-3">
              <LifeBuoy className="w-6 h-6 text-amber-500" />
              <div>
                <p className="text-xs text-muted">Open Support / Abuse Tickets</p>
                <p className="text-2xl font-bold text-foreground">{data.metrics.openTicketsCount}</p>
              </div>
            </Card>
          </div>

          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-foreground">Recent Tickets &amp; Abuse Reports</h2>
            {data.tickets.length === 0 ? (
              <p className="text-sm text-muted">No support tickets recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {data.tickets.map((t: any) => (
                  <div key={t.id} className="p-4 rounded-2xl border border-border bg-black/5 dark:bg-white/5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold uppercase tracking-wider text-primary">{t.category}</span>
                      <span className="text-muted">{t.createdAt}</span>
                    </div>
                    <p className="text-sm font-semibold text-foreground">{t.subject}</p>
                    <p className="text-xs text-muted">{t.message}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
