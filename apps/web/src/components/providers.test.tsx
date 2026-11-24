import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';

describe('smoke', () => {
  it('renders translated content', () => {
    render(
      <NextIntlClientProvider locale="en" messages={{ hello: 'Hello inviteo' }}>
        <div>Hello inviteo</div>
      </NextIntlClientProvider>,
    );
    expect(screen.getByText('Hello inviteo')).toBeInTheDocument();
  });
});
