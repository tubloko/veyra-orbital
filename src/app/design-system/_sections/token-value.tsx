'use client';

import { useSyncExternalStore } from 'react';
import { readThemeToken } from '@/theme/read-theme-token';
import type { ThemeToken } from '@/theme/theme-tokens';

type TokenValueProps = {
  token: ThemeToken;
};

function subscribeToNothing() {
  return () => {};
}

export function TokenValue({ token }: TokenValueProps) {
  const value = useSyncExternalStore(
    subscribeToNothing,
    () => readThemeToken(token),
    () => '',
  );

  return <span>{value}</span>;
}
