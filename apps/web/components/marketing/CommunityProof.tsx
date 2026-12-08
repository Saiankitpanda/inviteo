import React from 'react';

export interface CommunityMetric {
  /** Exact, verifiable value (e.g. "1,284") — never an estimate dressed as a fact. */
  value: string;
  label: string;
  /** Where the number comes from, documented for review. */
  source: string;
}

export interface CommunityTestimonial {
  /** Consented customer display name. */
  name: string;
  /** City — only with the customer's approval. */
  city?: string;
  eventType: string;
  quote: string;
  /** Only when the customer actually provided one. */
  rating?: number;
}

interface CommunityProofProps {
  metrics?: CommunityMetric[];
  testimonials?: CommunityTestimonial[];
}

/**
 * Authentic social proof — rendered only from verified, documented data.
 *
 * inviteo currently has no verified aggregate metrics and no consented
 * testimonials, so this component intentionally renders nothing and the
 * public pages show clearly labelled product examples instead. Never fill
 * these props with estimated or fabricated numbers.
 */
export function CommunityProof({ metrics = [], testimonials = [] }: CommunityProofProps) {
  const showMetrics = metrics.length > 0;
  const showTestimonials = testimonials.length > 0;

  if (!showMetrics && !showTestimonials) return null;

  return (
    <section aria-label="Community">
      {showMetrics && (
        <ul>
          {metrics.map((metric) => (
            <li key={metric.label}>
              <strong>{metric.value}</strong> {metric.label}
              <small>Source: {metric.source}</small>
            </li>
          ))}
        </ul>
      )}
      {showTestimonials && (
        <ul>
          {testimonials.map((t) => (
            <li key={`${t.name}-${t.eventType}`}>
              <blockquote>{t.quote}</blockquote>
              <p>
                {t.name}
                {t.city ? `, ${t.city}` : ''} — {t.eventType}
                {typeof t.rating === 'number' ? ` · ${t.rating}/5` : ''}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
