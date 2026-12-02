'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppTheme } from '@/lib/context/ThemeContext';

export interface CollaboratorDraft {
  id: string;
  name: string;
  phone?: string;
  email?: string;
}

export function CollaboratorInvite({
  people,
  onChange,
}: {
  people: CollaboratorDraft[];
  onChange: (next: CollaboratorDraft[]) => void;
}) {
  const { tr } = useAppTheme();
  const [channel, setChannel] = useState<'phone' | 'email'>('phone');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const reset = () => {
    setName('');
    setPhone('');
    setEmail('');
    setCode('');
    setCodeSent(false);
    setNote('');
  };

  const sendCode = async () => {
    setBusy(true);
    setNote('');
    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || tr('Could not send a code.', 'कोड नहीं भेजा जा सका।'));
      setCodeSent(true);
      setNote(
        data.devCode
          ? tr(`Code sent. On this machine the code is ${data.devCode}.`, `कोड भेज दिया गया। इस मशीन पर कोड ${data.devCode} है।`)
          : tr('Code sent.', 'कोड भेज दिया गया।'),
      );
    } catch (err) {
      setNote(err instanceof Error ? err.message : tr('Could not send a code.', 'कोड नहीं भेजा जा सका।'));
    } finally {
      setBusy(false);
    }
  };

  const addPhone = async () => {
    if (!name.trim()) {
      setNote(tr('Add the collaborator’s name.', 'सहयोगी का नाम जोड़ें।'));
      return;
    }
    setBusy(true);
    setNote('');
    try {
      const res = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp: code, checkOnly: true }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || tr('That code did not match.', 'यह कोड मेल नहीं खाया।'));
      onChange([
        ...people,
        { id: `phone-${Date.now()}`, name: name.trim(), phone: data.mobile || phone.trim() },
      ]);
      reset();
    } catch (err) {
      setNote(err instanceof Error ? err.message : tr('Could not verify that number.', 'यह नंबर सत्यापित नहीं हो सका।'));
    } finally {
      setBusy(false);
    }
  };

  const addEmail = () => {
    if (!name.trim()) {
      setNote(tr('Add the collaborator’s name.', 'सहयोगी का नाम जोड़ें।'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setNote(tr('Enter a valid email address.', 'सही ईमेल पता दर्ज करें।'));
      return;
    }
    onChange([...people, { id: `email-${Date.now()}`, name: name.trim(), email: email.trim() }]);
    reset();
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#3a3a3a] p-3">
      <div>
        <p className="text-sm font-semibold">{tr('Invite a collaborator', 'सहयोगी को आमंत्रित करें')}</p>
        <p className="text-xs text-[#777777] mt-1">
          {tr(
            'Add someone by a phone number checked with a code, or by email. They can help after you publish.',
            'किसी को कोड से जांचे गए फ़ोन नंबर या ईमेल से जोड़ें। आपके प्रकाशित करने के बाद वे मदद कर सकते हैं।',
          )}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          aria-pressed={channel === 'phone'}
          className={`min-h-[44px] rounded-full border px-3 text-sm font-semibold ${channel === 'phone' ? 'bg-[#D7FF00] text-[#151515] border-[#D7FF00]' : 'border-[#777777]'}`}
          onClick={() => { setChannel('phone'); setNote(''); }}
        >
          {tr('Phone + code', 'फ़ोन + कोड')}
        </button>
        <button
          type="button"
          aria-pressed={channel === 'email'}
          className={`min-h-[44px] rounded-full border px-3 text-sm font-semibold ${channel === 'email' ? 'bg-[#D7FF00] text-[#151515] border-[#D7FF00]' : 'border-[#777777]'}`}
          onClick={() => { setChannel('email'); setNote(''); }}
        >
          {tr('Email', 'ईमेल')}
        </button>
      </div>
      <Input label={tr('Their name', 'उनका नाम')} placeholder={tr('e.g. Meera', 'उदा. मीरा')} value={name} onChange={(e) => setName(e.target.value)} />
      {channel === 'phone' ? (
        <div className="space-y-2">
          <Input label={tr('Phone number', 'फ़ोन नंबर')} placeholder={tr('10-digit mobile', '10 अंकों का मोबाइल नंबर')} value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Button type="button" variant="secondary" size="sm" isLoading={busy && !codeSent} onClick={sendCode}>
            {tr('Send code', 'कोड भेजें')}
          </Button>
          {codeSent && (
            <div className="flex flex-wrap gap-2 items-end">
              <div className="flex-1 min-w-[140px]">
                <Input label={tr('Verification code', 'सत्यापन कोड')} placeholder={tr('6-digit code', '6 अंकों का कोड')} value={code} onChange={(e) => setCode(e.target.value)} />
              </div>
              <Button type="button" variant="primary" size="sm" isLoading={busy} onClick={addPhone}>
                {tr('Verify and add', 'सत्यापित करें और जोड़ें')}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <Input label={tr('Email', 'ईमेल')} placeholder="name@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="button" variant="primary" size="sm" onClick={addEmail}>
            {tr('Add collaborator', 'सहयोगी जोड़ें')}
          </Button>
        </div>
      )}
      {note && <p className="text-xs text-[#FF3D9A]" role="status">{note}</p>}
      {people.length > 0 && (
        <ul className="space-y-2">
          {people.map((person) => (
            <li key={person.id} className="flex items-center justify-between gap-2 text-sm">
              <span>
                <span className="font-semibold">{person.name}</span>
                <span className="block text-xs text-[#777777]">{person.phone || person.email}</span>
              </span>
              <button
                type="button"
                className="text-xs text-[#FF3D9A]"
                onClick={() => onChange(people.filter((item) => item.id !== person.id))}
              >
                {tr('Remove', 'हटाएं')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
