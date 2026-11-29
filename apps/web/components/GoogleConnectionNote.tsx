'use client';

import React, { useEffect, useState } from 'react';
import { hasRememberedGoogleConnection } from '@/lib/googleOAuth';

export function GoogleConnectionNote() {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    setConnected(hasRememberedGoogleConnection());
  }, []);

  return (
    <p className="text-xs font-semibold text-[#f5f2ea]">
      {connected
        ? 'Google stays connected on this device for Drive, Meet, and Calendar.'
        : 'Drive, Meet, and Calendar share one Google permission. After the first allow, inviteo reuses it.'}
    </p>
  );
}
