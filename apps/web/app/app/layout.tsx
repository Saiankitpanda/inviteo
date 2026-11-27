'use client';

import React from 'react';
import { RequireAuth } from '@/components/auth/RequireAuth';

export default function AppWorkspaceLayout({ children }: { children: React.ReactNode }) {
  return <RequireAuth purpose="create, publish, and manage invitations">{children}</RequireAuth>;
}
