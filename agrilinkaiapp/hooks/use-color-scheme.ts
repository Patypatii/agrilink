import { useColorScheme as useRNColorScheme } from 'react-native';
import { useTheme } from '@/context/theme-context';

export function useColorScheme() {
  try {
    const { colorScheme } = useTheme();
    return colorScheme;
  } catch {
    return useRNColorScheme();
  }
}
