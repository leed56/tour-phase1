import { useEffect } from 'react';
import { ImageBackground, ImageSourcePropType, ImageStyle, StyleProp, StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { royalTheme } from '../theme/royalTheme';

type RoyalFadeImageProps = {
  source: ImageSourcePropType;
  style?: StyleProp<ImageStyle>;
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'center';
};

export function RoyalFadeImage({ source, style, resizeMode = 'cover' }: RoyalFadeImageProps) {
  const reduced=useReducedMotion();
  const opacity = useSharedValue(0);

  useEffect(() => {
    if(reduced){opacity.value=1;return;}
    opacity.value = 0;
    opacity.value = withTiming(1, { duration: 240 });
  }, [opacity, source, reduced]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View style={[styles.wrap, style]}>
      <View style={styles.placeholder} />
      <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
        {/*
          Plain Image applies the loaded photo's natural pixel size as an
          explicit inline width/height on web, which beats
          StyleSheet.absoluteFill regardless of resizeMode — galleries using
          this component rendered at the source photo's raw dimensions
          instead of the card's actual box. ImageBackground's visible layer
          is a CSS background-image sized via background-size, which doesn't
          have this problem.
        */}
        <ImageBackground source={source} resizeMode={resizeMode} style={StyleSheet.absoluteFill} imageStyle={styles.image} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', backgroundColor: royalTheme.colors.surface },
  placeholder: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.06)' },
  image: { width: '100%', height: '100%' },
});
