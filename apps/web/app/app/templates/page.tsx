'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ArrowRight } from 'lucide-react';

const ALL_TEMPLATES = [
  { id: 'birthday', title: 'Birthday Celebration', cover: '/assets/covers/birthday.svg', desc: 'Vibrant celebratory mood with cake and balloon highlights' },
  { id: 'wedding', title: 'Wedding & Reception', cover: '/assets/covers/wedding.svg', desc: 'Timeless luxury with elegant floral elements' },
  { id: 'dinner', title: 'Intimate Dinner Soirée', cover: '/assets/covers/dinner.svg', desc: 'Warm ambient lighting and fine dining aesthetics' },
  { id: 'house-party', title: 'House Party & Chill', cover: '/assets/covers/house-party.svg', desc: 'Energetic neon glows for lively get-togethers' },
  { id: 'meetup', title: 'Community Meetup', cover: '/assets/covers/meetup.svg', desc: 'Modern geometric layout for tech and creator talks' },
  { id: 'festival', title: 'Cultural Festival & Gala', cover: '/assets/covers/festival.svg', desc: 'Rich celebratory colors for holidays and festivities' },
  { id: 'graduation', title: 'Graduation Milestone', cover: '/assets/covers/graduation.svg', desc: 'Distinguished scholarly palette honoring achievement' },
  { id: 'trip', title: 'Group Getaway & Trip', cover: '/assets/covers/trip.svg', desc: 'Serene scenic backdrop for vacations and adventures' },
];

export default function TemplatesPage() {
  return (
    <div className="max-w-7xl mx-auto py-8 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-foreground">
          Curated Design Templates
        </h1>
        <p className="text-sm text-muted">
          Pick a bespoke theme crafted specifically for your celebration.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {ALL_TEMPLATES.map((tmpl) => (
          <Card key={tmpl.id} className="p-0 overflow-hidden flex flex-col justify-between group">
            <div>
              <div className="aspect-[4/3] w-full overflow-hidden bg-black/10 relative">
                <img
                  src={tmpl.cover}
                  alt={tmpl.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-5">
                <h3 className="text-base font-bold font-serif text-foreground">{tmpl.title}</h3>
                <p className="text-xs text-muted mt-1 leading-relaxed">{tmpl.desc}</p>
              </div>
            </div>
            <div className="p-4 pt-0">
              <Link href={`/app/events/new?template=${tmpl.id}`}>
                <Button variant="primary" size="sm" className="w-full">
                  Use Template
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
