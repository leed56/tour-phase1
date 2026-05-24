import { useState, type ReactNode } from 'react';
import { ImageBackground, StyleProp, ImageStyle, View, ViewStyle } from 'react-native';

export const DEFAULT_TRAVEL_IMAGE = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop';

type SafeImageBackgroundProps = {
  uri?: string;
  fallbackUri?: string;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  children?: ReactNode;
};

export function SafeImageBackground({ uri, fallbackUri = DEFAULT_TRAVEL_IMAGE, style, imageStyle, children }: SafeImageBackgroundProps) {
  const [failed, setFailed] = useState(false);
  const finalUri = failed || !uri ? fallbackUri : uri;

  return (
    <View style={style}>
      <ImageBackground
        source={{ uri: finalUri }}
        onError={() => setFailed(true)}
        style={{ flex: 1 }}
        imageStyle={imageStyle}
      >
        {children}
      </ImageBackground>
    </View>
  );
}
