'use client';

import type React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { Attribute } from 'next-themes/dist/types';

interface ThemeProviderProps {
  children: React.ReactNode;
  attribute?: Attribute | undefined;
  defaultTheme?: string;
  enableSystem?: boolean;
  disableTransitionOnChange?: boolean;
}

export function ThemeProvider({
  children,
  ...props
}: ThemeProviderProps): JSX.Element {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}