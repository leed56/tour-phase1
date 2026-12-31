import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { Animated, ImageBackground, ImageSourcePropType, StyleSheet, View, ViewStyle } from 'react-native';

type RoyalParallaxHeroProps = {
  source: ImageSourcePropType;
  height?: number;
  scrollY: Animated.Value;
  children: ReactNode;
  style?: ViewStyle;
};

export function RoyalParallaxHero({ source, height = 430, scrollY, children, style }: RoyalParallaxHeroProps) {
  const translateY = scrollY.interpolate({
    inputRange: [-height, 0, height],
    outputRange: [height * 0.35, 0, -height * 0.22],
    extrapolate: 'clamp',
  });
  const scale = scrollY.interpolate({
    inputRange: [-height, 0],
    outputRange: [1.14, 1],
    extrapolateRight: 'clamp',
  });

  return (
    <View style={[{ height, overflow: 'hidden' }, style]}>
      {/*
        Plain Image (Animated or not) applies the loaded photo's natural
        pixel size as an explicit inline width/height on web, which beats
        StyleSheet.absoluteFill regardless of resizeMode — the underlying
        <img> renders at e.g. 1024x630 instead of stretching, so
        overflow:hidden just clips to the image's top-left corner.
        ImageBackground doesn't have this problem (its visible layer is a
        CSS background-image sized via background-size, proven reliable
        everywhere else in this app) — use it here purely for sizing.
      */}
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY }, { scale }] }]}>
        <ImageBackground source={source} resizeMode="cover" style={StyleSheet.absoluteFill} imageStyle={styles.image} />
      </Animated.View>
      <LinearGradient colors={['#03191477','transparent','#03191412','#031914fa']} locations={[0,.29,.45,1]} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: '100%' },
});
