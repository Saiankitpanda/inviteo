import React from 'react';

interface LegalSectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
}

/**
 * A titled, anchorable section of a legal or policy document.
 * Uses the same tokens as the rest of the app; text is kept at AA contrast.
 */
export const LegalSection: React.FC<LegalSectionProps> = ({ id, title, children }) => {
  return (
    <section id={id} className="scroll-mt-24 glass p-6 sm:p-8">
      <h2 className="text-lg sm:text-xl font-serif font-bold text-foreground leading-snug">{title}</h2>
      <div className="mt-3 space-y-3 text-sm text-muted leading-relaxed [&_strong]:text-foreground [&_a]:underline [&_a]:underline-offset-2 [&_a]:hover:text-foreground [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mt-1.5 [&_code]:font-mono [&_code]:text-xs [&_code]:text-foreground">
        {children}
      </div>
    </section>
  );
};
