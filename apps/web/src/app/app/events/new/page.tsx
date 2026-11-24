'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { templates, createEventDraftInputSchema, type TemplateId } from '@inviteo/domain';
import { useEventsStore } from '@/store/events';
import { formatDateTime } from '@/lib/utils';

const steps = ['template', 'details', 'style', 'privacy', 'preview'] as const;
type Step = (typeof steps)[number];

function BuilderInner() {
  const t = useTranslations('builder');
  const locale = useLocale();
  const router = useRouter();
  const search = useSearchParams();
  const createDraft = useEventsStore((s) => s.createDraft);
  const updateDraft = useEventsStore((s) => s.updateDraft);
  const publishDraft = useEventsStore((s) => s.publishDraft);
  const [step, setStep] = useState<Step>('template');
  const [draftId, setDraftId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const initialTemplate = (search.get('template') as TemplateId) || 'birthday';
  const tpl = templates.find((x) => x.id === initialTemplate) ?? templates[0]!;
  const [form, setForm] = useState({
    title: '',
    description: '',
    templateId: tpl.id as TemplateId,
    coverPath: tpl.coverPath,
    startAt: '',
    endAt: '',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
    venueName: '',
    venueAddress: '',
    visibility: 'unlisted' as const,
    hideAddressUntilRsvp: false,
    allowPlusOnes: true,
    maxPlusOnes: 2,
  });

  useEffect(() => {
    const tId = (search.get('template') as TemplateId) || 'birthday';
    const selected = templates.find((x) => x.id === tId);
    if (selected) setForm((f) => ({ ...f, templateId: selected.id, coverPath: selected.coverPath }));
  }, [search]);

  const canGoNext = useMemo(() => {
    if (step === 'details') return Boolean(form.title && form.startAt && form.endAt);
    return true;
  }, [step, form]);

  function validate() {
    const parsed = createEventDraftInputSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0] ?? 'form')] = issue.message;
      setErrors(next);
      return false;
    }
    setErrors({});
    return true;
  }

  function saveDraft() {
    if (!validate()) return;
    const ownerUid = localStorage.getItem('inviteo-demo-user') || 'demo-host';
    if (draftId) {
      updateDraft(draftId, form);
      return draftId;
    }
    const draft = createDraft(ownerUid, form);
    setDraftId(draft.id);
    return draft.id;
  }

  function onPublish() {
    const id = saveDraft();
    if (!id) return;
    const published = publishDraft(id);
    if (published) router.push(`/app/events/${published.id}`);
  }

  const idx = steps.indexOf(step);
  return (
    <main>
      <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {steps.map((s, i) => (
          <button key={s} className="btn btn-secondary text-sm" style={i === idx ? { background: 'var(--primary)', color: 'var(--on-primary)', borderColor: 'transparent' } : undefined} onClick={() => setStep(s)}>
            {i + 1}. {t(`step${s[0]!.toUpperCase()}${s.slice(1)}` as never)}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_420px]">
        <div className="glass card-pad">
          {step === 'template' && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {templates.map((tplItem) => (
                <button key={tplItem.id} className="overflow-hidden rounded-2xl border text-left" style={{ borderColor: form.templateId === tplItem.id ? 'var(--primary)' : 'var(--border)' }} onClick={() => setForm((f) => ({ ...f, templateId: tplItem.id, coverPath: tplItem.coverPath }))}>
                  <Image src={tplItem.coverPath} alt="" width={600} height={750} className="aspect-[4/5] w-full object-cover" />
                  <div className="p-3"><p className="font-medium capitalize">{tplItem.id.replace('-', ' ')}</p></div>
                </button>
              ))}
            </div>
          )}
          {step === 'details' && (
            <div className="grid gap-4">
              <div><label className="label" htmlFor="title">{t('eventTitle')}</label><input id="title" className="field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />{errors.title && <p className="mt-1 text-sm" style={{ color: 'var(--declined)' }}>{errors.title}</p>}</div>
              <div><label className="label" htmlFor="desc">{t('description')}</label><textarea id="desc" className="field" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="label" htmlFor="start">{t('start')}</label><input id="start" type="datetime-local" className="field" value={form.startAt} onChange={(e) => setForm({ ...form, startAt: e.target.value })} />{errors.startAt && <p className="mt-1 text-sm" style={{ color: 'var(--declined)' }}>{errors.startAt}</p>}</div>
                <div><label className="label" htmlFor="end">{t('end')}</label><input id="end" type="datetime-local" className="field" value={form.endAt} onChange={(e) => setForm({ ...form, endAt: e.target.value })} />{errors.endAt && <p className="mt-1 text-sm" style={{ color: 'var(--declined)' }}>{errors.endAt || (errors.endAt === undefined && errors[''] ? '' : '')}</p>}</div>
              </div>
              <div><label className="label" htmlFor="tz">{t('timezone')}</label><input id="tz" className="field" value={form.timeZone} onChange={(e) => setForm({ ...form, timeZone: e.target.value })} /></div>
              <div><label className="label" htmlFor="venue">{t('venueName')}</label><input id="venue" className="field" value={form.venueName} onChange={(e) => setForm({ ...form, venueName: e.target.value })} /></div>
              <div><label className="label" htmlFor="addr">{t('venueAddress')}</label><input id="addr" className="field" value={form.venueAddress} onChange={(e) => setForm({ ...form, venueAddress: e.target.value })} /></div>
            </div>
          )}
          {step === 'style' && (
            <div className="space-y-4">
              <p className="muted">M1 uses the supplied cover artwork. Event cover styling is independent from the app accent theme.</p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {templates.map((tplItem) => (
                  <button key={tplItem.id} className="overflow-hidden rounded-2xl border" style={{ borderColor: form.templateId === tplItem.id ? 'var(--primary)' : 'var(--border)' }} onClick={() => setForm((f) => ({ ...f, templateId: tplItem.id, coverPath: tplItem.coverPath }))}>
                    <Image src={tplItem.coverPath} alt="" width={600} height={750} className="aspect-[4/5] w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
          {step === 'privacy' && (
            <div className="space-y-4">
              <div><label className="label" htmlFor="vis">{t('visibility')}</label><select id="vis" className="field" value={form.visibility} onChange={(e) => setForm({ ...form, visibility: e.target.value as 'unlisted' })}><option value="unlisted">{t('unlisted')}</option><option value="restricted" disabled>{t('restricted')}</option></select></div>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.hideAddressUntilRsvp} onChange={(e) => setForm({ ...form, hideAddressUntilRsvp: e.target.checked })} /> {t('hideAddress')}</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.allowPlusOnes} onChange={(e) => setForm({ ...form, allowPlusOnes: e.target.checked })} /> {t('allowPlusOnes')}</label>
              <div><label className="label" htmlFor="max">{t('maxPlusOnes')}</label><input id="max" className="field" type="number" min={0} max={5} value={form.maxPlusOnes} onChange={(e) => setForm({ ...form, maxPlusOnes: Number(e.target.value) })} /></div>
            </div>
          )}
          {step === 'preview' && (
            <div className="space-y-4">
              <div className="rounded-2xl border p-4 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>{t('publishNote')}</div>
              <button className="btn btn-primary" onClick={onPublish}>{t('publish')}</button>
              <button className="btn btn-secondary ml-2" onClick={() => { saveDraft(); }}>{t('saveDraft')}</button>
            </div>
          )}
          <div className="mt-6 flex flex-wrap gap-2">
            <button className="btn btn-secondary" onClick={() => setStep(steps[Math.max(0, idx - 1)]!)} disabled={idx === 0}>{t('back')}</button>
            <button className="btn btn-primary" onClick={() => { if (step === 'details' && !validate()) return; setStep(steps[Math.min(steps.length - 1, idx + 1)]!); }} disabled={!canGoNext || idx === steps.length - 1}>{t('next')}</button>
            <button className="btn btn-ghost" onClick={() => saveDraft()}>{t('saveDraft')}</button>
          </div>
        </div>
        <aside className="glass overflow-hidden self-start">
          <Image src={form.coverPath} alt="" width={800} height={1000} className="aspect-[4/5] w-full object-cover" />
          <div className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--primary)' }}>{t('preview')}</p>
            <h2 className="mt-1 text-2xl font-semibold">{form.title || 'Event title'}</h2>
            <p className="muted mt-2 text-sm">{form.startAt ? formatDateTime(form.startAt, locale, form.timeZone) : 'Date and time'}</p>
            <p className="muted text-sm">{form.venueName || 'Venue'}</p>
            {form.description && <p className="mt-3 text-sm leading-relaxed">{form.description}</p>}
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function NewEventPage() {
  return <Suspense fallback={<div className="glass card-pad">Loading builder...</div>}><BuilderInner /></Suspense>;
}
