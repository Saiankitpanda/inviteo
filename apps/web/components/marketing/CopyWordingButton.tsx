'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/**
 * Copy-to-clipboard action for sample invitation wording.
 * Client-side only; nothing is stored or transmitted.
 */
export function CopyWordingButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable — leave the wording selectable by hand.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-border bg-surface text-xs font-semibold hover:border-foreground transition-colors"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          Copied
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
          {label}
        </>
      )}
    </button>
  );
}
