import { I18nManager } from 'react-native';
import { MobileLanguage, mobileLanguages } from './mobileI18n';

export function getMobileLanguageDirection(language: MobileLanguage): 'ltr' | 'rtl' {
  return mobileLanguages.find((item) => item.code === language)?.direction || 'ltr';
}

export function isRTLLanguage(language: MobileLanguage): boolean {
  return getMobileLanguageDirection(language) === 'rtl';
}

export function applyMobileRTL(language: MobileLanguage) {
  const rtl = isRTLLanguage(language);

  if (rtl) {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
  } else {
    I18nManager.allowRTL(false);
    I18nManager.forceRTL(false);
  }

  return rtl;
}

export function getTextAlign(language: MobileLanguage): 'left' | 'right' {
  return isRTLLanguage(language) ? 'right' : 'left';
}

export function getRowDirection(language: MobileLanguage): 'row' | 'row-reverse' {
  return isRTLLanguage(language) ? 'row-reverse' : 'row';
}
