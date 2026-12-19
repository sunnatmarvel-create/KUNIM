import React, { useRef } from 'react';
import { View, Text, TextInput, Pressable, Animated, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useStore } from '../store';

export const tap = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); };

export function Card({ children, style }) {
  const { c } = useStore();
  return <View style={[s.card, { backgroundColor: c.card }, style]}>{children}</View>;
}

export function Btn({ label, onPress, kind = 'primary', style, disabled }) {
  const { c } = useStore();
  const sc = useRef(new Animated.Value(1)).current;
  const bg = kind === 'primary' ? c.acc : kind === 'danger' ? c.bad : c.line;
  const fg = kind === 'secondary' ? c.text : '#fff';
  const to = v => Animated.spring(sc, { toValue: v, useNativeDriver: true, speed: 40 }).start();
  return (
    <Animated.View style={[{ transform: [{ scale: sc }], opacity: disabled ? 0.4 : 1 }, style]}>
      <Pressable disabled={disabled} onPressIn={() => to(0.96)} onPressOut={() => to(1)}
        onPress={() => { tap(); onPress && onPress(); }}
        style={[s.btn, { backgroundColor: bg }]} accessibilityRole="button">
        <Text style={[s.btnT, { color: fg }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

export function Field({ label, style, ...p }) {
  const { c } = useStore();
  return (
    <View style={{ marginTop: 12, ...(style || {}) }}>
      {label ? <Text style={[s.label, { color: c.sub }]}>{label}</Text> : null}
      <TextInput placeholderTextColor={c.sub} {...p}
        style={[s.input, { backgroundColor: c.bg, color: c.text, borderColor: c.line }]} />
    </View>
  );
}

export function Seg({ options, value, onChange }) {
  const { c } = useStore();
  return (
    <View style={[s.seg, { backgroundColor: c.line }]}>
      {options.map(o => (
        <Pressable key={o.v} onPress={() => { tap(); onChange(o.v); }}
          style={[s.segI, value === o.v && { backgroundColor: c.card }]}>
          <Text style={{ color: c.text, fontWeight: '600', fontSize: 14 }}>{o.l}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Bar({ pct, color }) {
  const { c } = useStore();
  return (
    <View style={[s.bar, { backgroundColor: c.line }]}>
      <View style={{ height: '100%', width: pct + '%', backgroundColor: color || c.ok, borderRadius: 6 }} />
    </View>
  );
}

export const Title = ({ children }) => { const { c } = useStore(); return <Text style={{ fontSize: 32, fontWeight: '800', color: c.text, letterSpacing: -0.5 }}>{children}</Text>; };
export const Sub = ({ children, style }) => { const { c } = useStore(); return <Text style={[{ color: c.sub, fontSize: 15, marginTop: 2, marginBottom: 14 }, style]}>{children}</Text>; };

const s = StyleSheet.create({
  card: { borderRadius: 20, padding: 16, marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  btn: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center' },
  btnT: { fontSize: 16, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 16 },
  seg: { flexDirection: 'row', borderRadius: 12, padding: 3, gap: 3 },
  segI: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  bar: { height: 10, borderRadius: 6, overflow: 'hidden', marginTop: 10 },
});
