import {
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  Inter_900Black,
} from '@expo-google-fonts/inter';
import {
  Playfair_400Regular,
  Playfair_700Bold,
} from '@expo-google-fonts/playfair';
import { useFonts } from 'expo-font';

export function useRoyalFonts(): boolean {
  const [loaded, error] = useFonts({
    Playfair_400Regular,
    Playfair_700Bold,
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Inter_900Black,
  });
  return loaded || Boolean(error);
}
