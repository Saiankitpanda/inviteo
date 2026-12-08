'use client';

import React from 'react';
import Link from 'next/link';
import { WashingMachine } from './WashingMachine';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppTheme } from '@/lib/context/ThemeContext';

export type FeedbackVariant = 'loading' | 'empty' | 'network-error' | 'server-error' | 'not-found';

interface FeedbackStateProps {
  variant: FeedbackVariant;
  title: string;
  description?: string;
  onRetry?: () => void;
  actionHref?: string;
  actionLabel?: string;
}

export function FeedbackState({
  variant,
  title,
  description,
  onRetry,
  actionHref,
  actionLabel,
}: FeedbackStateProps) {
  const { tr } = useAppTheme();
  const isLoading = variant === 'loading';

  return (
    <Card className="max-w-md mx-auto p-6 sm:p-8 text-center space-y-4">
      <WashingMachine paused={!isLoading} label={title} />
      <div className="space-y-1.5">
        <h2 className="text-xl font-serif font-bold text-foreground">{title}</h2>
        {description && <p className="text-sm text-muted leading-relaxed">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        {onRetry && (
          <Button variant="primary" onClick={onRetry} className="min-h-[44px]">
            {tr('Try Again', 'फिर कोशिश करें')}
          </Button>
        )}
        {actionHref && actionLabel && (
          <Link href={actionHref}>
            <Button variant={onRetry ? 'secondary' : 'primary'} className="min-h-[44px]">
              {actionLabel}
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}
