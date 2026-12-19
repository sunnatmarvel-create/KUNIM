import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useStore } from '../store';

export default function Welcome({ onEnd }) {
  const { c, t, state } = useStore();
  const y = useRef(new Animated.Value(-70)).current, o = useRef(new Animated.Value(0)).current, f = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(y, { toValue: 0, friction: 7, useNativeDriver: true }),
      Animated.timing(o, { toValue: 1, duration: 700, useNativeDriver: true }),
    ]).start();
    const a = setTimeout(() => Animated.timing(f, { toValue: 0, duration: 500, useNativeDriver: true }).start(onEnd), 1800);
    return () => clearTimeout(a);
  }, []);
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', opacity: f }]}>
      <Animated.Text style={{ fontSize: 34, fontWeight: '800', color: c.text, textAlign: 'center', paddingHorizontal: 24, opacity: o, transform: [{ translateY: y }] }}>
        {t('wel').replace('{n}', state.user.first)}
      </Animated.Text>
    </Animated.View>
  );
}
