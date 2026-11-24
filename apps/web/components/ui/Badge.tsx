import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'going' | 'maybe' | 'declined' | 'pending' | 'primary' | 'muted';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  className = '',
  ...props
}) => {
  const variantStyles = {
    going: 'bg-success/15 text-success border-success/30',
    maybe: 'bg-maybe/15 text-maybe border-maybe/30',
    declined: 'bg-declined/15 text-declined border-declined/30',
    pending: 'bg-muted/15 text-muted border-muted/30',
    primary: 'bg-primary/15 text-primary border-primary/30',
    muted: 'bg-black/5 dark:bg-white/5 text-muted border-border',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
