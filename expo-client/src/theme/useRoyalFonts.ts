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

import { useEffect, useState } from 'react';

import { Platform } from 'react-native';



/** On web, Google Fonts load from index.html — do not block the UI on expo-font. */

export function useRoyalFonts(): boolean {

  const [loaded] = useFonts({

    Playfair_400Regular,

    Playfair_700Bold,

    Inter_400Regular,

    Inter_600SemiBold,

    Inter_700Bold,

    Inter_800ExtraBold,

    Inter_900Black,

  });

  const [webReady, setWebReady] = useState(Platform.OS === 'web');



  useEffect(() => {

    if (Platform.OS !== 'web') return;

    setWebReady(true);

  }, []);



  if (Platform.OS === 'web') {

    return webReady;

  }



  return loaded;

}

