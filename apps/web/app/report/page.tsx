'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authFetch } from '@/lib/authFetch';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { ShieldAlert, CheckCircle2, Info } from 'lucide-react';

const REASONS = [
  { value: 'spam', label: 'Spam', emoji: '📨' },
  { value: 'harassment', label: 'Harassment', emoji: '🚫' },
  { value: 'impersonation', label: 'Impersonation', emoji: '🎭' },
  { value: 'inappropriate', label: 'Inappropriate content', emoji: '⚠️' },
  { value: 'privacy', label: 'Privacy violation', emoji: '🔒' },
  { value: 'other', label: 'Something else', emoji: '❓' },
] as const;

const REASON_LABELS_HI: Record<(typeof REASONS)[number]['value'], string> = {
  spam: 'स्पैम',
  harassment: 'उत्पीड़न',
  impersonation: 'नकल (किसी और का रूप धरना)',
  inappropriate: 'अनुचित सामग्री',
  privacy: 'प्राइवेसी का उल्लंघन',
  other: 'कुछ और',
};

export default function ReportAbusePage() {
  const { tr } = useAppTheme();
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
    if (!reason) next.reason = tr('Choose the reason that best fits.', 'सबसे सही कारण चुनें।');
    if (!message.trim() || message.trim().length < 10) {
      next.message = tr('Please describe what happened (at least 10 characters).', 'कृपया बताएं कि क्या हुआ (कम से कम 10 अक्षर)।');
    }
    if (!confirm) next.confirm = tr('Please confirm the report is truthful.', 'कृपया पुष्टि करें कि यह रिपोर्ट सच्ची है।');
    if (
      targetUrl.trim() &&
      !/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(targetUrl.trim())
    ) {
      next.targetUrl = tr('That doesn\u2019t look like a valid link.', 'यह सही लिंक नहीं लग रहा।');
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
      if (!data.success) throw new Error(data.error || tr('Could not submit report', 'रिपोर्ट जमा नहीं हो सकी'));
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
          ✶ {tr('Report abuse', 'दुरुपयोग की रिपोर्ट करें')}
        </p>
        <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-serif font-bold tracking-tight text-foreground leading-[1.08]">
          {tr('Something\'s not right?', 'कुछ ठीक नहीं लग रहा?')}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed">
          {tr(
            'Report spam, harassment, impersonation or unsafe content. Every report goes straight to our moderation queue with a reference ID, and our',
            'स्पैम, उत्पीड़न, नकल या असुरक्षित कंटेंट की रिपोर्ट करें। हर रिपोर्ट रेफ़रेंस ID के साथ सीधे हमारी मॉडरेशन कतार में जाती है, और हमारे',
          )}{' '}
          <a className="underline underline-offset-2 hover:text-foreground" href="/legal/guidelines">
            {tr('Community Guidelines', 'कम्युनिटी गाइडलाइंस')}
          </a>{' '}
          {tr('explain what we remove and why.', 'बताते हैं कि हम क्या हटाते हैं और क्यों।')}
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
                <h2 className="text-xl font-serif font-bold text-foreground">{tr('Report recorded', 'रिपोर्ट दर्ज हो गई')}</h2>
                <p className="mt-1 text-sm text-muted">
                  {tr('Our moderation team will review it. We only reach out if we need more context.', 'हमारी मॉडरेशन टीम इसकी जांच करेगी। ज़्यादा जानकारी चाहिए होगी तभी हम आपसे संपर्क करेंगे।')}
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
                  {tr('Submit another report', 'एक और रिपोर्ट जमा करें')}
                </Button>
                <Button variant="primary" onClick={() => window.history.back()}>
                  {tr('Back to safety', 'सुरक्षित पेज पर लौटें')}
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
                  {tr('What are you reporting?', 'आप किस बारे में रिपोर्ट कर रहे हैं?')}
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
                        {tr(item.label, REASON_LABELS_HI[item.value])}
                      </span>
                    </button>
                  ))}
                </div>
                {fieldErrors.reason && (
                  <span className="text-xs text-declined font-medium">{fieldErrors.reason}</span>
                )}
              </fieldset>

              <Input
                label={tr('Invitation or content link (optional)', 'निमंत्रण या कंटेंट का लिंक (वैकल्पिक)')}
                placeholder="https://www.inviteo.me/i/…"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                error={fieldErrors.targetUrl}
                helperText={tr('Paste the exact link so our team can look at the same thing you saw.', 'सटीक लिंक पेस्ट करें ताकि हमारी टीम वही देख सके जो आपने देखा।')}
              />

              <Input
                label={tr('Summary (optional)', 'सारांश (वैकल्पिक)')}
                placeholder={tr('e.g., Harassing messages in the event room', 'जैसे, इवेंट रूम में परेशान करने वाले मैसेज')}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="report-message"
                  className="text-xs font-semibold text-muted uppercase tracking-wider"
                >
                  {tr('Details', 'विवरण')}
                </label>
                <textarea
                  id="report-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={tr('What happened? Include names, messages and anything that helps us review fairly.', 'क्या हुआ? नाम, मैसेज और वह सब कुछ लिखें जिससे हम निष्पक्ष जांच कर सकें।')}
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
                  {tr(
                    'I confirm this report is truthful and made in good faith. False or abusive reports can result in account restrictions.',
                    'मैं पुष्टि करता/करती हूं कि यह रिपोर्ट सच्ची है और नेक नीयत से की गई है। झूठी या गलत इरादे वाली रिपोर्ट पर अकाउंट पर पाबंदी लग सकती है।',
                  )}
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
                {tr('Submit Abuse Report', 'दुरुपयोग की रिपोर्ट जमा करें')}
              </Button>
            </form>
          )}
        </Card>

        <aside className="space-y-4">
          <div className="glass p-5 space-y-3">
            <ShieldAlert className="w-5 h-5 text-pink" aria-hidden="true" />
            <p className="text-sm font-bold text-foreground">{tr('What we do with reports', 'हम रिपोर्ट का क्या करते हैं')}</p>
            <ul className="list-disc pl-4 text-xs text-muted space-y-1.5 leading-relaxed">
              <li>{tr('Every report is reviewed by a human moderator.', 'हर रिपोर्ट की जांच कोई इंसान (मॉडरेटर) करता है।')}</li>
              <li>{tr('We remove content that breaks the guidelines.', 'जो कंटेंट नियमों के खिलाफ़ होता है, हम उसे हटा देते हैं।')}</li>
              <li>{tr('Repeat or serious violations can suspend an account.', 'बार-बार या गंभीर उल्लंघन पर अकाउंट सस्पेंड हो सकता है।')}</li>
              <li>{tr('You\'ll get a reference ID to follow up with.', 'फ़ॉलो-अप के लिए आपको एक रेफ़रेंस ID मिलेगी।')}</li>
            </ul>
          </div>
          <div className="glass p-5 space-y-3">
            <Info className="w-5 h-5 text-foreground" aria-hidden="true" />
            <p className="text-sm font-bold text-foreground">{tr('Immediate danger?', 'तुरंत खतरा है?')}</p>
            <p className="text-xs text-muted leading-relaxed">
              {tr(
                'If someone is in immediate danger, contact your local emergency services first — then report here so we can act on the account.',
                'अगर किसी की जान को तुरंत खतरा है, तो पहले अपनी स्थानीय इमरजेंसी सेवाओं से संपर्क करें — फिर यहां रिपोर्ट करें ताकि हम उस अकाउंट पर कार्रवाई कर सकें।',
              )}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
