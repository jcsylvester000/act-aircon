'use client';

import { useEffect } from 'react';
import { useStore } from '@/store';

// Runs once on app load: reconciles the persisted user with the server session
// cookie and flips `authReady`, so route guards wait for a definitive answer
// instead of bouncing a logged-in user to /login during hydration.
export default function AuthBootstrap() {
  const restoreSession = useStore(s => s.restoreSession);
  useEffect(() => { void restoreSession(); }, [restoreSession]);
  return null;
}
