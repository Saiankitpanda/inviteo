import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  glass = true,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`rounded-2xl p-6 transition-all duration-300 ${
        glass
          ? 'glass shadow-xl'
          : 'bg-surface border border-border shadow-sm'
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
