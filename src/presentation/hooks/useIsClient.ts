'use client';

import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/** Hydration-safe hook returning true only on the client. */
export function useIsClient(): boolean {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}
