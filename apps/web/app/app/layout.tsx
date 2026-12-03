'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { normalizePath } from '@/lib/dockNav';

export default function AppWorkspaceLayout({ children }: { children: React.ReactNode }) {
  // Theme Studio is a public gallery. Signing in stays on create and manage.
  if (normalizePath(usePathname() || '') === '/app/templates') return <>{children}</>;
  return <RequireAuth purpose="create, publish, and manage invitations">{children}</RequireAuth>;
}
