'use client';

import React, { useEffect, useState } from 'react';
import { hasRememberedGoogleConnection } from '@/lib/googleOAuth';
import { useAppTheme } from '@/lib/context/ThemeContext';

export function GoogleConnectionNote() {
  const { tr } = useAppTheme();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    setConnected(hasRememberedGoogleConnection());
  }, []);

  return (
    <p className="text-xs font-semibold text-[#f5f2ea]">
      {connected
        ? tr(
            'Paste a Meet or Drive link. inviteo does not ask Google for extra access.',
            'Meet या Drive लिंक पेस्ट करें। inviteo Google से अतिरिक्त अनुमति नहीं माँगता।'
          )
        : tr(
            'Paste a Meet or Drive link. inviteo does not ask Google for extra access.',
            'Meet या Drive लिंक पेस्ट करें। inviteo Google से अतिरिक्त अनुमति नहीं माँगता।'
          )}
    </p>
  );
}
