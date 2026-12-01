'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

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
      if (!res.ok || !data.success) throw new Error(data.error || 'Could not send a code.');
      setCodeSent(true);
      setNote(data.devCode ? `Code sent. On this machine the code is ${data.devCode}.` : 'Code sent.');
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'Could not send a code.');
    } finally {
      setBusy(false);
    }
  };

  const addPhone = async () => {
    if (!name.trim()) {
      setNote('Add the collaborator’s name.');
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
      if (!res.ok || !data.success) throw new Error(data.error || 'That code did not match.');
      onChange([
        ...people,
        { id: `phone-${Date.now()}`, name: name.trim(), phone: data.mobile || phone.trim() },
      ]);
      reset();
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'Could not verify that number.');
    } finally {
      setBusy(false);
    }
  };

  const addEmail = () => {
    if (!name.trim()) {
      setNote('Add the collaborator’s name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setNote('Enter a valid email address.');
      return;
    }
    onChange([...people, { id: `email-${Date.now()}`, name: name.trim(), email: email.trim() }]);
    reset();
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#3a3a3a] p-3">
      <div>
        <p className="text-sm font-semibold">Invite a collaborator</p>
        <p className="text-xs text-[#777777] mt-1">
          Add someone by a phone number checked with a code, or by email. They can help after you publish.
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          aria-pressed={channel === 'phone'}
          className={`min-h-[44px] rounded-full border px-3 text-sm font-semibold ${channel === 'phone' ? 'bg-[#D7FF00] text-[#151515] border-[#D7FF00]' : 'border-[#777777]'}`}
          onClick={() => { setChannel('phone'); setNote(''); }}
        >
          Phone + code
        </button>
        <button
          type="button"
          aria-pressed={channel === 'email'}
          className={`min-h-[44px] rounded-full border px-3 text-sm font-semibold ${channel === 'email' ? 'bg-[#D7FF00] text-[#151515] border-[#D7FF00]' : 'border-[#777777]'}`}
          onClick={() => { setChannel('email'); setNote(''); }}
        >
          Email
        </button>
      </div>
      <Input label="Their name" placeholder="e.g. Meera" value={name} onChange={(e) => setName(e.target.value)} />
      {channel === 'phone' ? (
        <div className="space-y-2">
          <Input label="Phone number" placeholder="10-digit mobile" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Button type="button" variant="secondary" size="sm" isLoading={busy && !codeSent} onClick={sendCode}>
            Send code
          </Button>
          {codeSent && (
            <div className="flex flex-wrap gap-2 items-end">
              <div className="flex-1 min-w-[140px]">
                <Input label="Verification code" placeholder="6-digit code" value={code} onChange={(e) => setCode(e.target.value)} />
              </div>
              <Button type="button" variant="primary" size="sm" isLoading={busy} onClick={addPhone}>
                Verify and add
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <Input label="Email" placeholder="name@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <Button type="button" variant="primary" size="sm" onClick={addEmail}>
            Add collaborator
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
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
