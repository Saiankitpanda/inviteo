/* From Uiverse.io by augustin_4687 - https://uiverse.io/augustin_4687/modern-husky-6
   MIT License, Copyright (c) augustin_4687 (Augustin Hiebel) */

import React from 'react';
import styles from './Button.module.css';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  disabled,
  type = 'button',
  ...props
}) => {
  if (variant === 'ghost') {
    const ghostSize =
      size === 'sm'
        ? 'text-xs px-3 py-1.5 gap-1.5'
        : size === 'lg'
          ? 'text-base px-6 py-3.5 gap-2.5'
          : 'text-sm px-4 py-2.5 gap-2';
    return (
      <button
        type={type}
        className={`inline-flex items-center justify-center font-medium transition-all duration-150 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 text-foreground disabled:opacity-50 disabled:pointer-events-none ${ghostSize} ${className}`}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        )}
        {children}
      </button>
    );
  }

  const sizeClass =
    size === 'sm' ? styles.sizeSm : size === 'lg' ? styles.sizeLg : styles.sizeMd;

  const variantClass =
    variant === 'secondary' || variant === 'outline'
      ? styles.tactileSecondary
      : variant === 'danger'
        ? styles.tactileDanger
        : '';

  return (
    <button
      type={type}
      className={`${styles.tactileBtn} ${sizeClass} ${variantClass} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      <div className={styles.tactileInner}>
        <span className={styles.tactileLabel}>
          {isLoading ? (
            <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : null}
          {children}
        </span>
      </div>
    </button>
  );
};
