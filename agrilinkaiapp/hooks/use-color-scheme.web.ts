import { useEffect, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';
import { useTheme } from '@/context/theme-context';

export function useColorScheme() {
  const [hasHydrated, setHasHydrated] = useState(false);
  const rnColorScheme = useRNColorScheme();
  
  useEffect(() => {
    setHasHydrated(true);
  }, []);

  try {
    const { colorScheme } = useTheme();
    if (hasHydrated) return colorScheme;
  } catch {
    if (hasHydrated) return rnColorScheme;
  }

  return 'light';
}
