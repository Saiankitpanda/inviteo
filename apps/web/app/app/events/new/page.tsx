'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EventCategory, EventModel } from '@inviteo/domain';
import { Sparkles, Calendar, MapPin, Eye, Save, Globe, Lock, Share2 } from 'lucide-react';
import Image from 'next/image';

const TEMPLATES: Array<{ id: string; category: EventCategory; title: string; cover: string }> = [
  { id: 'birthday', category: 'birthday', title: 'Birthday Celebration', cover: '/assets/covers/birthday.svg' },
  { id: 'wedding', category: 'wedding', title: 'Wedding & Reception', cover: '/assets/covers/wedding.svg' },
  { id: 'dinner', category: 'dinner', title: 'Intimate Dinner Soirée', cover: '/assets/covers/dinner.svg' },
  { id: 'house-party', category: 'house-party', title: 'House Party & Chill', cover: '/assets/covers/house-party.svg' },
  { id: 'meetup', category: 'meetup', title: 'Community Meetup', cover: '/assets/covers/meetup.svg' },
  { id: 'festival', category: 'festival', title: 'Cultural Festival & Gala', cover: '/assets/covers/festival.svg' },
  { id: 'graduation', category: 'graduation', title: 'Graduation Milestone', cover: '/assets/covers/graduation.svg' },
  { id: 'trip', category: 'trip', title: 'Group Getaway & Trip', cover: '/assets/covers/trip.svg' },
];

export default function NewEventPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { dict } = useAppTheme();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<EventCategory>('birthday');
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0]);
  const [startAt, setStartAt] = useState('');
  const [locationName, setLocationName] = useState('');
  const [address, setAddress] = useState('');
  const [hideUntilRsvp, setHideUntilRsvp] = useState(false);
  const [allowPlusOnes, setAllowPlusOnes] = useState(true);
  const [maxPlusOnes, setMaxPlusOnes] = useState(1);
  const [capacity, setCapacity] = useState<number | ''>('');
  const [visibility, setVisibility] = useState<'unlisted' | 'private' | 'public'>('unlisted');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Restore draft if available in localStorage
  useEffect(() => {
    const draft = localStorage.getItem('inviteo_event_draft');
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed.title) setTitle(parsed.title);
        if (parsed.description) setDescription(parsed.description);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.startAt) setStartAt(parsed.startAt);
        if (parsed.locationName) setLocationName(parsed.locationName);
        if (parsed.address) setAddress(parsed.address);
      } catch (e) {
        console.warn('Failed to parse draft', e);
      }
    }
  }, []);

  const saveLocalDraft = () => {
    localStorage.setItem(
      'inviteo_event_draft',
      JSON.stringify({
        title,
        description,
        category,
        startAt,
        locationName,
        address,
      })
    );
  };

  const handleSubmit = async (publishNow = false) => {
    if (!title.trim()) {
      setError('Please provide an event title');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      // Format startAt safely to ISO
      const isoDate = startAt ? new Date(startAt).toISOString() : new Date(Date.now() + 86400000 * 7).toISOString();

      const payload = {
        event: {
          title,
          description,
          category,
          templateId: selectedTemplate.id,
          coverPath: selectedTemplate.cover,
          startAt: isoDate,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          location: {
            name: locationName || 'Grand Hall / Online Venue',
            address,
            hideUntilRsvp,
            isOnline: false,
          },
          visibility,
          rsvpSettings: {
            allowPlusOnes,
            maxPlusOnesPerGuest: maxPlusOnes,
            capacity: capacity ? Number(capacity) : null,
            requireApproval: false,
          },
        },
        ownerId: user?.uid || 'demo-host-1',
        publish: publishNow,
      };

      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to create event');
      }

      localStorage.removeItem('inviteo_event_draft');

      if (publishNow) {
        router.push(`/i/${data.event.invitationToken}`);
      } else {
        router.push(`/app/events/${data.event.id}`);
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-4">
      <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight text-foreground">
            {dict.event.createTitle}
          </h1>
          <p className="text-sm text-muted mt-1">
            Design your invitation, set guest capacity, and prepare to bring people together.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              saveLocalDraft();
              alert('Draft saved locally in your browser!');
            }}
          >
            <Save className="w-4 h-4" />
            {dict.event.saveDraft}
          </Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={loading}
            onClick={() => handleSubmit(true)}
          >
            <Share2 className="w-4 h-4" />
            {dict.event.publish}
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-declined/10 text-declined border border-declined/20 text-sm">
          {error}
        </div>
      )}

      {/* Split-screen Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editor (7 columns) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Template Cover Selection */}
          <Card>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted mb-4">
              1. Choose a Curated Theme
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  type="button"
                  onClick={() => {
                    setSelectedTemplate(tmpl);
                    setCategory(tmpl.category);
                  }}
                  className={`group relative rounded-xl overflow-hidden border-2 text-left transition-all aspect-[4/3] ${
                    selectedTemplate.id === tmpl.id
                      ? 'border-primary ring-2 ring-primary/30 scale-[1.02]'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <img
                    src={tmpl.cover}
                    alt={tmpl.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-2.5 flex flex-col justify-end">
                    <span className="text-xs font-semibold text-white truncate">{tmpl.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* Details */}
          <Card className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              2. Event Details
            </h2>
            <Input
              label={dict.event.titleLabel}
              placeholder={dict.event.titlePlaceholder}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">
                {dict.event.descriptionLabel}
              </label>
              <textarea
                rows={4}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                placeholder={dict.event.descriptionPlaceholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={dict.event.startAtLabel}
                type="datetime-local"
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
              />
              <Input
                label={dict.event.locationLabel}
                placeholder={dict.event.locationPlaceholder}
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
              />
            </div>

            <Input
              label="Detailed Address or Meeting Link"
              placeholder="e.g. 100 Sunset Blvd, Beverly Hills, CA"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            <label className="flex items-center gap-2 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={hideUntilRsvp}
                onChange={(e) => setHideUntilRsvp(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span className="text-xs text-muted font-medium">
                {dict.event.hideLocationUntilRsvp}
              </span>
            </label>
          </Card>

          {/* RSVP & Capacity Rules */}
          <Card className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              3. RSVP & Guest Limits
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowPlusOnes}
                  onChange={(e) => setAllowPlusOnes(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-sm text-foreground font-medium">
                  {dict.event.allowPlusOnes}
                </span>
              </label>

              {allowPlusOnes && (
                <Input
                  label={dict.event.maxPlusOnes}
                  type="number"
                  min={1}
                  max={10}
                  value={maxPlusOnes}
                  onChange={(e) => setMaxPlusOnes(Number(e.target.value))}
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={dict.event.capacity}
                type="number"
                placeholder="Unlimited if empty"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value === '' ? '' : Number(e.target.value))}
              />

              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-xs font-semibold text-muted uppercase tracking-wider">
                  {dict.event.visibilityLabel}
                </label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-sm"
                >
                  <option value="unlisted">{dict.event.unlisted}</option>
                  <option value="private">{dict.event.private}</option>
                  <option value="public">{dict.event.public}</option>
                </select>
              </div>
            </div>
          </Card>
        </div>

        {/* Live Preview (5 columns) */}
        <div className="lg:col-span-5">
          <div className="sticky top-24">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-primary" />
                {dict.event.livePreview}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                Guest View
              </span>
            </div>

            {/* Mocked Invitation Card */}
            <div className="rounded-3xl overflow-hidden border border-border shadow-2xl bg-surface/80 backdrop-blur-xl transition-all">
              {/* Cover Art */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/10">
                <img
                  src={selectedTemplate.cover}
                  alt="Cover"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/30" />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/80 dark:bg-black/80 backdrop-blur-md text-foreground capitalize shadow-sm">
                    {category}
                  </span>
                </div>
              </div>

              {/* Invitation Content */}
              <div className="p-6 space-y-4">
                <h3 className="text-2xl font-bold font-serif text-foreground leading-tight">
                  {title || 'Your Event Title'}
                </h3>

                <p className="text-sm text-muted line-clamp-3">
                  {description || 'Event description will appear here to welcome your guests.'}
                </p>

                <div className="space-y-2 pt-2 border-t border-border/60">
                  <div className="flex items-center gap-2.5 text-xs text-foreground font-medium">
                    <Calendar className="w-4 h-4 text-primary shrink-0" />
                    <span>{startAt ? new Date(startAt).toLocaleString() : 'Date to be confirmed'}</span>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs text-foreground font-medium">
                    <MapPin className="w-4 h-4 text-primary shrink-0" />
                    <span>
                      {locationName || 'Venue location'}
                      {hideUntilRsvp && (
                        <span className="ml-1 text-[10px] text-muted font-normal italic">
                          (Revealed upon RSVP)
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Mock RSVP action bar */}
                <div className="pt-4 border-t border-border/60 flex items-center justify-between">
                  <span className="text-xs text-muted">Ready to respond?</span>
                  <Button variant="primary" size="sm" disabled>
                    RSVP
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
