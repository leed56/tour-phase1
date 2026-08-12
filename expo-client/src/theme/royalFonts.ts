import { Platform } from 'react-native';



const nativeFonts = {

  display: 'Playfair_700Bold',

  displayRegular: 'Playfair_400Regular',

  ui: 'Inter_400Regular',

  uiSemiBold: 'Inter_600SemiBold',

  uiBold: 'Inter_700Bold',

  uiExtraBold: 'Inter_800ExtraBold',

  uiBlack: 'Inter_900Black',

} as const;



/** Web uses Google Fonts linked in public/index.html (works better on phone browsers). */

const webFonts = {

  display: 'Playfair Display',

  displayRegular: 'Playfair Display',

  ui: 'Inter',

  uiSemiBold: 'Inter',

  uiBold: 'Inter',

  uiExtraBold: 'Inter',

  uiBlack: 'Inter',

} as const;



export const royalFonts = Platform.OS === 'web' ? webFonts : nativeFonts;

