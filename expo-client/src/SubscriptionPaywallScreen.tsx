import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

interface Props {
  onSubscribe: () => void;
  onSkip: () => void;
  onRestore: () => void;
}

const premiumFeatures = [
  'Unlimited AI travel concierge',
  'Smart AI itinerary generation',
  'Premium hotel AI matching',
  'Offline saved itineraries',
  'Priority booking support',
  'Ad-free experience',
  'Exclusive travel deals',
];

export function SubscriptionPaywallScreen({ onSubscribe, onSkip, onRestore }: Props) {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(244, 183, 68, 0.15)', 'transparent', 'transparent']}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.topSpacer} />
        
        {/* Crown & Radial Glow */}
        <View style={styles.iconContainer}>
          <View style={styles.iconGlow} />
          <View style={styles.iconCircle}>
            <Ionicons name="ribbon-outline" size={54} color="#f4b744" />
          </View>
        </View>

        {/* Headline */}
        <Text style={styles.headline}>Unlock Ceylon Royal</Text>
        <Text style={styles.subHeadline}>Experience Sri Lanka with premium travel privileges</Text>

        {/* Price Tag with Gold Shimmer */}
        <View style={styles.priceContainer}>
          <LinearGradient
            colors={['#f4b744', '#ffd275', '#f4b744']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.priceBadge}
          >
            <Text style={styles.priceText}>USD 1.99 / 30 Days</Text>
          </LinearGradient>
        </View>

        {/* Premium Features List */}
        <View style={styles.featuresList}>
          {premiumFeatures.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <View style={styles.checkCircle}>
                <Ionicons name="checkmark" size={14} color="#00120f" />
              </View>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>

        {/* Reassurance text */}
        <Text style={styles.reassuranceText}>One-time payment · No auto-renewal</Text>

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <Pressable onPress={onSubscribe} style={styles.subscribeBtnWrap}>
            <LinearGradient
              colors={['#f4b744', '#ffd275']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.subscribeButton}
            >
              <Text style={styles.subscribeText}>Start Royal Experience</Text>
            </LinearGradient>
          </Pressable>

          <Pressable onPress={onSkip} style={styles.skipButton}>
            <Text style={styles.skipText}>Continue with Free plan</Text>
          </Pressable>
        </View>

        {/* Restore purchases link */}
        <Pressable onPress={onRestore} style={styles.restoreLink}>
          <Text style={styles.restoreText}>Restore purchases</Text>
        </Pressable>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#00120f',
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  topSpacer: {
    height: 60,
  },
  iconContainer: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  iconGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(244, 183, 68, 0.25)',
    filter: 'blur(20px)',
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1.5,
    borderColor: 'rgba(244, 183, 68, 0.4)',
    backgroundColor: 'rgba(0, 18, 15, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#f4b744',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  headline: {
    fontSize: 32,
    fontFamily: 'serif',
    fontWeight: '900',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  subHeadline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.65)',
    textAlign: 'center',
    paddingHorizontal: 16,
    marginBottom: 24,
    lineHeight: 20,
  },
  priceContainer: {
    marginBottom: 30,
  },
  priceBadge: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
  },
  priceText: {
    color: '#00120f',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  featuresList: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.035)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(244, 183, 68, 0.15)',
    padding: 20,
    marginBottom: 20,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#f4b744',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 14,
    fontWeight: '700',
  },
  reassuranceText: {
    color: 'rgba(255, 255, 255, 0.45)',
    fontSize: 12,
    marginBottom: 24,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
    alignItems: 'center',
  },
  subscribeBtnWrap: {
    width: '100%',
    height: 54,
    borderRadius: 16,
    overflow: 'hidden',
  },
  subscribeButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subscribeText: {
    color: '#00120f',
    fontSize: 16,
    fontWeight: '900',
  },
  skipButton: {
    width: '100%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  restoreLink: {
    marginTop: 20,
    padding: 8,
  },
  restoreText: {
    color: 'rgba(255, 255, 255, 0.35)',
    fontSize: 12,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 60,
  },
});
