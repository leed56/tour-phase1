import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';

export const fallbackImage = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop';

export function GoldHeader({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <View style={ui.headerRow}>
      <View style={{ flex: 1 }}>
        <Text style={ui.eyebrow}>{eyebrow}</Text>
        <Text style={ui.headerTitle}>{title}</Text>
      </View>
      <LinearGradient colors={['rgba(212,175,55,0.28)', 'rgba(212,175,55,0.06)']} style={ui.logoBubble}>
        <Text style={ui.logoText}>🦁</Text>
      </LinearGradient>
    </View>
  );
}

export function PremiumHero({ image, title, subtitle, onPress }: { image?: string; title: string; subtitle: string; onPress?: () => void }) {
  return (
    <ImageBackground source={{ uri: image || fallbackImage }} style={ui.hero} imageStyle={ui.heroImage}>
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.88)']} style={StyleSheet.absoluteFillObject} />
      <View style={ui.heroTopRow}>
        <GlassPill text="VIP" />
        <GlassPill text="4.9 ★" />
      </View>
      <View style={ui.heroContent}>
        <Text style={ui.heroSubtitle}>{subtitle}</Text>
        <Text style={ui.heroTitle}>{title}</Text>
        {onPress && (
          <Pressable onPress={onPress} style={ui.goldButton}>
            <Text style={ui.goldButtonText}>Explore premium trips</Text>
          </Pressable>
        )}
      </View>
    </ImageBackground>
  );
}

export function GlassPill({ text }: { text: string }) {
  return (
    <BlurView intensity={30} tint="dark" style={ui.glassPill}>
      <Text style={ui.glassText}>{text}</Text>
    </BlurView>
  );
}

export function PremiumTile({ icon, label, sub, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={ui.tile}>
      <Ionicons name={icon} size={27} color="#d4af37" />
      <View>
        <Text style={ui.tileLabel}>{label}</Text>
        <Text style={ui.tileSub}>{sub}</Text>
      </View>
    </Pressable>
  );
}

export function PremiumStat({ value, label }: { value: string; label: string }) {
  return (
    <View style={ui.statBox}>
      <Text style={ui.statValue}>{value}</Text>
      <Text style={ui.statLabel}>{label}</Text>
    </View>
  );
}

export const ui = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginBottom: 20 },
  eyebrow: { color: '#d4af37', fontSize: 11, textTransform: 'uppercase', letterSpacing: 3, marginTop: 16 },
  headerTitle: { color: '#fff', fontSize: 34, lineHeight: 40, fontWeight: '900', marginTop: 10 },
  logoBubble: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(212,175,55,0.30)', marginTop: 12 },
  logoText: { fontSize: 24 },
  hero: { height: 330, borderRadius: 34, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(212,175,55,0.20)', marginBottom: 18 },
  heroImage: { borderRadius: 34 },
  heroTopRow: { position: 'absolute', top: 16, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  heroContent: { flex: 1, justifyContent: 'flex-end', padding: 22 },
  heroSubtitle: { color: '#d4af37', fontSize: 12, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase' },
  heroTitle: { color: '#fff', fontSize: 31, lineHeight: 35, fontWeight: '900', marginTop: 8 },
  goldButton: { marginTop: 18, borderRadius: 18, backgroundColor: '#d4af37', paddingVertical: 14, alignItems: 'center' },
  goldButtonText: { color: '#0b0905', fontWeight: '900' },
  glassPill: { borderRadius: 999, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  glassText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  tile: { width: '48%', minHeight: 124, borderRadius: 26, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 18, justifyContent: 'space-between' },
  tileLabel: { color: '#fff', fontSize: 15, fontWeight: '900' },
  tileSub: { color: 'rgba(255,255,255,0.46)', fontSize: 11, marginTop: 4 },
  statBox: { flex: 1, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(212,175,55,0.14)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 14 },
  statValue: { color: '#fff', fontSize: 20, fontWeight: '900' },
  statLabel: { color: 'rgba(255,255,255,0.46)', fontSize: 11, marginTop: 4 },
});
