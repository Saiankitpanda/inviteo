'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authFetch } from '@/lib/authFetch';
import { CheckCircle2, Clock3, Mail } from 'lucide-react';
import { LEGAL_CONFIG } from '@/lib/legalConfig';
import { useAppTheme } from '@/lib/context/ThemeContext';

const CATEGORY_OPTIONS = [
  { value: 'support', label: 'General Support', hint: 'Questions about using inviteo' },
  { value: 'bug', label: 'Bug Report', hint: 'Something is broken or behaving oddly' },
  { value: 'privacy', label: 'Privacy Request', hint: 'Access, export or delete my data' },
  { value: 'abuse', label: 'Report Abuse', hint: 'Unsafe content or behaviour' },
] as const;

type Category = (typeof CATEGORY_OPTIONS)[number]['value'];

const CATEGORY_HI: Record<Category, { label: string; hint: string }> = {
  support: { label: 'सामान्य सहायता', hint: 'inviteo इस्तेमाल करने से जुड़े सवाल' },
  bug: { label: 'बग रिपोर्ट', hint: 'कुछ टूटा हुआ है या अजीब तरह से काम कर रहा है' },
  privacy: { label: 'प्राइवेसी अनुरोध', hint: 'मेरा डेटा देखना, एक्सपोर्ट करना या डिलीट करना' },
  abuse: { label: 'दुरुपयोग की रिपोर्ट', hint: 'असुरक्षित कंटेंट या व्यवहार' },
};

export default function SupportPage() {
  const { tr, locale } = useAppTheme();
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
    if (!name.trim()) next.name = tr('Please tell us your name.', 'कृपया अपना नाम बताएं।');
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = tr('That email address doesn\u2019t look right.', 'यह ईमेल पता सही नहीं लग रहा।');
    }
    if (!subject.trim()) next.subject = tr('A short subject helps us route your ticket.', 'छोटा-सा विषय लिखने से हम आपका टिकट सही जगह भेज पाते हैं।');
    if (!message.trim() || message.trim().length < 10) {
      next.message = tr('Please describe the issue (at least 10 characters).', 'कृपया समस्या बताएं (कम से कम 10 अक्षर)।');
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
      if (!data.success) throw new Error(data.error || tr('Could not submit ticket', 'टिकट जमा नहीं हो सका'));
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
  const activeCategoryLabel = activeCategory
    ? tr(activeCategory.label, CATEGORY_HI[activeCategory.value].label)
    : undefined;

  return (
    <div className="max-w-5xl mx-auto py-8 sm:py-12">
      <header className="max-w-2xl">
        <p className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
          ✶ {tr('Support', 'सपोर्ट')}
        </p>
        <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-foreground leading-[1.08]">
          {tr('We\'re here to help.', 'हम आपकी मदद के लिए हैं।')}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
          {tr(
            'Every ticket is saved to our support queue with a reference ID so we can follow up — from the inviteo brand, never a personal address.',
            'हर टिकट रेफ़रेंस ID के साथ हमारी सपोर्ट कतार में सेव होता है ताकि हम फ़ॉलो-अप कर सकें — inviteo ब्रांड की ओर से, कभी किसी निजी पते से नहीं।',
          )}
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
                <h2 className="text-xl font-serif font-bold text-foreground">{tr('Ticket received', 'टिकट मिल गया')}</h2>
                <p className="mt-1 text-sm text-muted">
                  {tr(
                    `We'll reply to ${email || 'the address on your account'} as soon as we can.`,
                    `हम जल्द से जल्द ${email || 'आपके अकाउंट के पते'} पर जवाब देंगे।`,
                  )}
                </p>
              </div>
              <p className="text-xs text-muted">
                {tr('Reference ID:', 'रेफ़रेंस ID:')}{' '}
                <code className="font-mono text-foreground bg-canvas px-2 py-1 rounded-lg select-all">
                  {ticketId}
                </code>
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-2">
                <Button variant="secondary" onClick={() => setTicketId(null)}>
                  {tr('Submit another ticket', 'एक और टिकट जमा करें')}
                </Button>
                <Button variant="primary" onClick={() => window.history.back()}>
                  {tr('Back to what I was doing', 'जहां था/थी वहीं लौटें')}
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
                  {tr('What is this about?', 'यह किस बारे में है?')}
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
                      <span className="block text-xs font-bold text-foreground">{tr(option.label, CATEGORY_HI[option.value].label)}</span>
                      <span className="mt-0.5 block text-[11px] text-muted">{tr(option.hint, CATEGORY_HI[option.value].hint)}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label={tr('Your name', 'आपका नाम')}
                  placeholder={tr('How should we address you?', 'हम आपको क्या कहकर बुलाएं?')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  error={fieldErrors.name}
                  required
                />
                <Input
                  label={tr('Your email (for replies)', 'आपका ईमेल (जवाब के लिए)')}
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={fieldErrors.email}
                />
              </div>

              <Input
                label={tr('Subject', 'विषय')}
                placeholder={tr('Brief summary of the issue…', 'समस्या का संक्षिप्त सार…')}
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
                  {tr('Details', 'विवरण')}
                </label>
                <textarea
                  id="support-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={tr(
                    `Tell us what happened for “${activeCategory?.label ?? 'this issue'}”. Include invitation links or error messages if you have them.`,
                    `“${activeCategoryLabel ?? 'इस समस्या'}” के बारे में बताएं कि क्या हुआ। निमंत्रण के लिंक या एरर मैसेज हों तो उन्हें भी लिखें।`,
                  )}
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
                {tr('Submit Support Ticket', 'सपोर्ट टिकट जमा करें')}
              </Button>
            </form>
          )}
        </Card>

        <aside className="space-y-4">
          <div className="glass p-5 space-y-3">
            <Clock3 className="w-5 h-5 text-foreground" aria-hidden="true" />
            <p className="text-sm font-bold text-foreground">{tr('What happens next?', 'आगे क्या होगा?')}</p>
            <ol className="list-decimal pl-4 text-xs text-muted space-y-1.5 leading-relaxed">
              <li>{tr('Your ticket is saved instantly with a reference ID.', 'आपका टिकट तुरंत रेफ़रेंस ID के साथ सेव हो जाता है।')}</li>
              <li>{tr('Our team reviews it, usually within a day.', 'हमारी टीम आमतौर पर एक दिन के भीतर इसे देखती है।')}</li>
              <li>{tr('You get a reply at the address you provided.', 'आपको दिए गए पते पर जवाब मिलता है।')}</li>
            </ol>
          </div>
          <div className="glass p-5 space-y-3">
            <Mail className="w-5 h-5 text-foreground" aria-hidden="true" />
            <p className="text-sm font-bold text-foreground">{tr('Prefer email?', 'ईमेल करना पसंद है?')}</p>
            <p className="text-xs text-muted leading-relaxed">
              {tr('Write to', 'यहां लिखें:')}{' '}
              <a
                className="underline underline-offset-2 hover:text-foreground"
                href={`mailto:${LEGAL_CONFIG.contactEmail}`}
              >
                {LEGAL_CONFIG.contactEmail}
              </a>
              {tr('. For urgent safety issues, use the', '। सुरक्षा से जुड़ी ज़रूरी समस्याओं के लिए')}{' '}
              <a className="underline underline-offset-2 hover:text-foreground" href="/report">
                {tr('Report abuse', 'दुरुपयोग की रिपोर्ट')}
              </a>{' '}
              {tr('form instead.', 'फ़ॉर्म का इस्तेमाल करें।')}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
