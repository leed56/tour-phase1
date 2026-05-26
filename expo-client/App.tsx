import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AIConciergeScreen } from './src/AIConciergeScreen';
import { ItineraryGeneratorPreview } from './src/ItineraryGeneratorPreview';
import { LuxuryHomeScreen } from './src/LuxuryHomeScreen';
import { MobileLanguage } from './src/mobileI18n';
import { PremiumCrowdScreen, PremiumMapScreen } from './src/PremiumScreens';
import { PremiumFlow } from './src/PremiumFlow';
import { ProfileBookingsScreen } from './src/ProfileBookingsScreen';

type Screen = 'home' | 'destinations' | 'hotels' | 'packages' | 'vehicles' | 'pois' | 'itinerary' | 'feed' | 'map' | 'ai' | 'profile';
type CatalogueScreen = 'destinations' | 'hotels' | 'packages' | 'vehicles';

export default function App() {
  const [language] = useState<MobileLanguage>('en');
  const [screen, setScreen] = useState<Screen>('home');

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.app}>
        <ScrollView style={styles.scrollArea} contentContainerStyle={screen === 'home' ? styles.homeContent : styles.content} showsVerticalScrollIndicator={false}>
          {screen === 'home' ? <LuxuryHomeScreen setScreen={setScreen} /> : null}
          {isCatalogue(screen) ? <PremiumFlow screen={screen} setScreen={setScreen} /> : null}
          {screen === 'feed' ? <PremiumCrowdScreen /> : null}
          {screen === 'map' ? <PremiumMapScreen setScreen={setScreen} /> : null}
          {screen === 'profile' ? <ProfileBookingsScreen /> : null}
          {screen === 'ai' ? <ScreenShell title="AI Concierge" onBack={() => setScreen('home')}><AIConciergeScreen language={language} /></ScreenShell> : null}
          {screen === 'itinerary' ? <ScreenShell title="AI Itinerary Planner" onBack={() => setScreen('home')}><ItineraryGeneratorPreview favorites={[]} language={language} /></ScreenShell> : null}
          <View style={styles.bottomSpacer} />
        </ScrollView>
        <Bottom active={screen} setScreen={setScreen} />
      </View>
    </SafeAreaView>
  );
}

function isCatalogue(screen: Screen): screen is CatalogueScreen {
  return screen === 'destinations' || screen === 'hotels' || screen === 'packages' || screen === 'vehicles';
}

function ScreenShell({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  return <View style={styles.shell}><View style={styles.topBar}><Pressable onPress={onBack} style={styles.backButton}><Ionicons name="chevron-back" size={22} color="#fff" /></Pressable><Text style={styles.shellTitle}>{title}</Text><View style={{ width: 38 }} /></View>{children}</View>;
}

function iconFor(screen: Screen): keyof typeof Ionicons.glyphMap {
  if (screen === 'home') return 'home';
  if (screen === 'vehicles') return 'car-outline';
  if (screen === 'feed') return 'people-outline';
  if (screen === 'profile') return 'person-outline';
  return 'navigate-outline';
}

function Bottom({ active, setScreen }: { active: Screen; setScreen: (screen: Screen) => void }) {
  const nav: { screen: Screen; label: string }[] = [{ screen: 'home', label: 'Home' }, { screen: 'destinations', label: 'Explore' }, { screen: 'vehicles', label: 'Vehicles' }, { screen: 'feed', label: 'Crowd' }, { screen: 'profile', label: 'Profile' }];
  return <View style={styles.tab}>{nav.map((item) => <Pressable key={item.screen} onPress={() => setScreen(item.screen)} style={styles.tabItem}><Ionicons name={iconFor(item.screen)} size={27} color={active === item.screen ? '#f4b744' : 'rgba(255,255,255,0.72)'} /><Text style={[styles.tabText, active === item.screen && styles.tabActive]}>{item.label}</Text></Pressable>)}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#00120f' }, app: { flex: 1, backgroundColor: '#00120f' }, scrollArea: { flex: 1, marginBottom: 92 }, homeContent: { padding: 0 }, content: { padding: 0 }, shell: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 120 }, topBar: { height: 44, flexDirection: 'row', alignItems: 'center', marginBottom: 12 }, backButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' }, shellTitle: { color: '#fff', flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '800' }, bottomSpacer: { height: 10 }, tab: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 92, borderTopWidth: 1, borderTopColor: 'rgba(244,183,68,0.17)', backgroundColor: 'rgba(0,28,22,0.98)', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingBottom: 12 }, tabItem: { alignItems: 'center', gap: 4, minWidth: 62 }, tabText: { color: 'rgba(255,255,255,0.78)', fontSize: 13 }, tabActive: { color: '#f4b744' },
});
