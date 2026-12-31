import { useReducedMotion } from 'react-native-reanimated';
import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';

type FadeInProps = {
  children: ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
};

export function MobileFadeIn({ children, delay = 0, style }: FadeInProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(7)).current;
  const reduced = useReducedMotion();

  useEffect(() => {
    if(reduced){opacity.setValue(1); translateY.setValue(0);return;}
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 260, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 260, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timer);
  }, [delay,opacity,translateY,reduced]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

type PressableScaleProps = PressableProps & {
  pressableStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function MobilePressableScale({ children, style, onPress, pressableStyle, ...props }: PressableScaleProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const reduced = useReducedMotion();
  const pressIn = () => {
    if(reduced)return;
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 24, bounciness: 6 }).start();
  };

  const pressOut = () => {
    if(reduced)return;
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 24, bounciness: 6 }).start();
  };

  return (
    <Animated.View style={[style, { transform: [{ scale }] }]}>
      <Pressable {...props} style={[{ flex: 1 }, pressableStyle]} onPress={onPress} onPressIn={pressIn} onPressOut={pressOut}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

export function MobileHeroEntrance({ children, style }: FadeInProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.985)).current;
  const reduced = useReducedMotion();

  useEffect(() => {
    if(reduced){opacity.setValue(1);scale.setValue(1);return;}
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 20, stiffness: 210 }),
    ]).start();
  }, [opacity,scale,reduced]);

  return (
    <Animated.View style={[style, { flex: 1, opacity, transform: [{ scale }] }]}>
      {children}
    </Animated.View>
  );
}
