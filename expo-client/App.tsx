import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ImageBackground, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AIConciergeScreen } from './src/AIConciergeScreen';
import { LanguageSelectScreen, LoginPreviewScreen, OnboardingScreen, SplashScreen } from './src/IntroScreens';
import { ItineraryGeneratorPreview } from './src/ItineraryGeneratorPreview';
import { MobileDetail } from './src/MobileDetail';
import { MobileSkeletonList } from './src/MobileSkeleton';
import { POIScreen } from './src/POIScreen';
import { loadMobileFavorites, saveMobileFavorites } from './src/MobileStorage';
import { MobileFavorite, isSaved, toggleSaved } from './src/favorites';
import { getSafeImageUri } from './src/mobileImages';
import { loadFirebaseMobileInventory } from './src/mobileFirebaseContent';
import { MobileLanguage, MobileTranslationKey, createMobileTranslator, loadMobileLanguage, mobileLanguages, saveMobileLanguage } from './src/mobileI18n';
import { applyMobileRTL } from './src/mobileRTL';
import { getFeedCopy, getMapCopy } from './src/mobileScreenCopy';
import { getProfileCollectionText, getSavedCountLabel, getSavedGroupTitle } from './src/profileLabels';
import { getPublicMobileCards, getPublicMobilePOICards, type MobileCardItem } from './src/publicMobileAdapters';
import { buildLuxuryRouteSuggestions } from './src/TravelRecommendation';

// Remaining file content intentionally unchanged.
