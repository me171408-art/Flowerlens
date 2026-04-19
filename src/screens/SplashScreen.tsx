import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SplashScreen() {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale   = useRef(new Animated.Value(0.88)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(scale,   { toValue: 1, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={s.root}>
      <Animated.View style={[s.row, { opacity, transform: [{ scale }] }]}>
        {/* Leaf icon cluster — like PlantNet */}
        <View style={s.iconWrap}>
          <Ionicons name="leaf"         size={34} color="#5D9E47" style={s.leafMain} />
          <Ionicons name="leaf-outline" size={22} color="#8ABF6E" style={s.leafSub}  />
        </View>

        {/* Text */}
        <Text style={s.text}>
          <Text style={s.textDark}>FlowerLens</Text>
          <Text style={s.textGreen}> Plant</Text>
        </Text>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  leafMain: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    transform: [{ rotate: '-20deg' }],
  },
  leafSub: {
    position: 'absolute',
    top: 0,
    right: 0,
    transform: [{ rotate: '15deg' }],
  },
  text: {
    fontSize: 28,
    letterSpacing: -0.3,
  },
  textDark:  { fontWeight: '700', color: '#444' },
  textGreen: { fontWeight: '400', color: '#5D9E47' },
});
