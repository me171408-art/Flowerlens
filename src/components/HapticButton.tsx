import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';
import * as Haptics from 'expo-haptics';

interface Props extends TouchableOpacityProps {
  haptic?: Haptics.ImpactFeedbackStyle;
}

export default function HapticButton({ onPress, haptic = Haptics.ImpactFeedbackStyle.Light, ...rest }: Props) {
  const handlePress = (e: any) => {
    Haptics.impactAsync(haptic);
    onPress?.(e);
  };
  return <TouchableOpacity onPress={handlePress} {...rest} />;
}
