'use client';

import React, { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';

export function ThemeToggle(): JSX.Element {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState<boolean>(false);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-20 h-10 bg-retro-bg border-2 border-retro-border rounded-none animate-pulse" />
    );
  }

  const toggleTheme = (): void => {
    setIsAnimating(true);
    setTheme(theme === 'dark' ? 'light' : 'dark');
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 500);
  };

  const lightModeCharacter = '🌞';
  const darkModeCharacter = '🌙';
  const isDark = theme === 'dark';

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleTheme}
      className={`
        relative w-20 h-10 p-0 border-2 rounded-none font-mono text-xs
        bg-retro-bg border-retro-border hover:border-retro-accent
        transition-all duration-200 hover:scale-105 hover:shadow-retro
        ${isAnimating ? 'animate-bounce' : ''}
        overflow-hidden
      `}
    >
      <div className="relative w-full h-full flex items-center justify-center">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="w-full h-full" style={{
            backgroundImage: `
              radial-gradient(circle at 25% 25%, currentColor 2px, transparent 2px),
              radial-gradient(circle at 75% 75%, currentColor 2px, transparent 2px)
            `,
            backgroundSize: '8px 8px'
          }} />
        </div>
        
        {/* Sliding character container */}
        <div className={`
          absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-in-out
          ${isDark ? 'transform translate-x-0' : 'transform -translate-x-full'}
        `}>
          <span className="text-lg pixelated">
            {darkModeCharacter}
          </span>
        </div>
        
        <div className={`
          absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-in-out
          ${isDark ? 'transform translate-x-full' : 'transform translate-x-0'}
        `}>
          <span className="text-lg pixelated">
            {lightModeCharacter}
          </span>
        </div>
        
        {/* Pixel border effect */}
        <div className="absolute inset-0 border border-retro-accent opacity-0 hover:opacity-100 transition-opacity duration-200" 
             style={{
               boxShadow: 'inset 0 0 0 1px currentColor'
             }} />
      </div>
      
      {/* Screen reader text */}
      <span className="sr-only">
        Switch to {isDark ? 'light' : 'dark'} mode
      </span>
    </Button>
  );
}