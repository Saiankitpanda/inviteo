import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { HelpCircle, ShieldAlert, LifeBuoy, Trash2 } from 'lucide-react';

const FAQS = [
  {
    q: 'Do guests need to install an app to RSVP?',
    a: 'No. Guests open your invitation link in any mobile or desktop browser and can RSVP, answer questions, and export to Google Calendar or Apple Calendar (.ics) in seconds.',
  },
  {
    q: 'How does password protection and hidden venue work?',
    a: 'You can set an optional event password in the builder (hashed on our servers) and hide exact venue addresses or online links until a guest submits their RSVP.',
  },
  {
    q: 'How do I add co-hosts?',
    a: 'Open your event dashboard → Overview → Co-hosts, and add a co-host by phone number or email. When they sign in with that phone or email, dashboard access links automatically.',
  },
  {
    q: 'How do photo albums work?',
    a: 'Paste a shared Google Drive folder link in the builder or event space so guests can view and contribute memories directly.',
  },
];

export default function HelpCentrePage() {
  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-foreground">Help Centre</h1>
        <p className="text-sm text-muted">Answers for hosts, co-hosts, and guests.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/support">
          <Card className="p-5 hover:border-primary/50 transition-colors h-full space-y-2">
            <LifeBuoy className="w-6 h-6 text-primary" />
            <h2 className="font-bold text-foreground">Contact Support</h2>
            <p className="text-xs text-muted">Submit a persisted support ticket and get a tracking ID.</p>
          </Card>
        </Link>
        <Link href="/report">
          <Card className="p-5 hover:border-primary/50 transition-colors h-full space-y-2">
            <ShieldAlert className="w-6 h-6 text-amber-500" />
            <h2 className="font-bold text-foreground">Report Abuse</h2>
            <p className="text-xs text-muted">Flag unsafe invitations, spam, or community violations.</p>
          </Card>
        </Link>
        <Link href="/account/delete">
          <Card className="p-5 hover:border-primary/50 transition-colors h-full space-y-2">
            <Trash2 className="w-6 h-6 text-red-500" />
            <h2 className="font-bold text-foreground">Delete Account</h2>
            <p className="text-xs text-muted">Request permanent removal of your account and PII.</p>
          </Card>
        </Link>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-serif font-bold text-foreground flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-primary" />
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((item) => (
            <Card key={item.q} className="p-5 space-y-1.5">
              <h3 className="text-sm font-bold text-foreground">{item.q}</h3>
              <p className="text-sm text-muted leading-relaxed">{item.a}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
