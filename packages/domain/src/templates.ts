import type { TemplateId } from './schemas';

export interface TemplateDef {
  id: TemplateId;
  coverPath: string;
  category: 'celebration' | 'gathering' | 'milestone' | 'travel';
}

export const templates: TemplateDef[] = [
  { id: 'birthday', coverPath: '/assets/covers/birthday.svg', category: 'celebration' },
  { id: 'wedding', coverPath: '/assets/covers/wedding.svg', category: 'celebration' },
  { id: 'dinner', coverPath: '/assets/covers/dinner.svg', category: 'gathering' },
  { id: 'house-party', coverPath: '/assets/covers/house-party.svg', category: 'gathering' },
  { id: 'meetup', coverPath: '/assets/covers/meetup.svg', category: 'gathering' },
  { id: 'festival', coverPath: '/assets/covers/festival.svg', category: 'celebration' },
  { id: 'graduation', coverPath: '/assets/covers/graduation.svg', category: 'milestone' },
  { id: 'trip', coverPath: '/assets/covers/trip.svg', category: 'travel' },
];

export function getTemplate(id: TemplateId): TemplateDef {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown template: ${id}`);
  return t;
}
