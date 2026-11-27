import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full flex flex-col gap-1.5 text-left">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={`w-full min-h-[48px] px-4 py-3 rounded-xl border-0 bg-[var(--surface-2,#f2eee9)] text-foreground placeholder:text-muted/70 transition-shadow focus:outline-none focus:ring-2 focus:ring-primary/40 ${
            error ? 'ring-2 ring-declined/50 focus:ring-declined/40' : ''
          } ${className}`}
          {...props}
        />
        {error && <span className="text-xs text-declined font-medium">{error}</span>}
        {helperText && !error && <span className="text-xs text-muted">{helperText}</span>}
      </div>
    );
  }
);

Input.displayName = 'Input';
