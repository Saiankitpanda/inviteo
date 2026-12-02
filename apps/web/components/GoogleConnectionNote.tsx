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
            'Google stays connected on this device for Drive, Meet, and Calendar.',
            'Drive, Meet और Calendar के लिए Google इस डिवाइस पर कनेक्टेड रहेगा।'
          )
        : tr(
            'Drive, Meet, and Calendar share one Google permission. After the first allow, inviteo reuses it.',
            'Drive, Meet और Calendar एक ही Google परमिशन इस्तेमाल करते हैं। पहली बार अनुमति देने के बाद inviteo उसे दोबारा इस्तेमाल करता है।'
          )}
    </p>
  );
}
