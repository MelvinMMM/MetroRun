'use client';

import { useState, useEffect, useCallback } from 'react';
import { AuthModeState, authService, AuthUser } from '@/services/auth-service';

/** React hook exposing current authenticated user, guest mode, and auth actions. */
export function useAuth() {
  const [authState, setAuthState] = useState<{ user: AuthUser | null; mode: AuthModeState }>(() =>
    authService.getSnapshot()
  );

  useEffect(() => {
    return authService.subscribe(setAuthState);
  }, []);

  const continueAsGuest = useCallback(() => authService.continueAsGuest(), []);
  const signInWithGoogle = useCallback(() => authService.signInWithGoogle(), []);
  const signInWithEmail = useCallback(
    (email: string, password: string) => authService.signInWithEmail(email, password),
    []
  );
  const registerWithEmail = useCallback(
    (name: string, email: string, password: string) => authService.registerWithEmail(name, email, password),
    []
  );
  const logout = useCallback(() => authService.logout(), []);

  return {
    user: authState.user,
    authMode: authState.mode,
    isAuthenticated: !!authState.user,
    isCloudAuthAvailable: authService.isCloudAuthAvailable(),
    continueAsGuest,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    logout,
  };
}
