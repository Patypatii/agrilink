'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from './ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="relative h-10 w-20 rounded-full bg-slate-100 p-1 transition-all hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
      aria-label="Toggle theme"
    >
      <div className="flex h-full w-full items-center justify-between px-2">
        <Sun className="h-4 w-4 text-amber-500 opacity-40 dark:opacity-0 transition-opacity" />
        <Moon className="h-4 w-4 text-blue-400 opacity-0 dark:opacity-40 transition-opacity" />
      </div>
      <div
        className={`absolute top-1 left-1 h-8 w-8 rounded-full bg-white shadow-md transition-transform duration-300 dark:bg-slate-900 ${
          theme === 'dark' ? 'translate-x-10' : 'translate-x-0'
        } flex items-center justify-center`}
      >
        {theme === 'light' ? (
          <Sun className="h-4 w-4 text-amber-500 animate-spin-slow" />
        ) : (
          <Moon className="h-4 w-4 text-blue-400" />
        )}
      </div>
    </button>
  );
}
