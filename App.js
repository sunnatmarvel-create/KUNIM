import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StoreProvider, useStore } from './src/store';
import Register from './src/screens/Register';
import Planner from './src/screens/Planner';
import Settings from './src/screens/Settings';
import TimerScreen from './src/screens/Timer';
import Welcome from './src/components/Welcome';
import { tap } from './src/components/ui';

function Toast({ msg }) {
  const y = useRef(new Animated.Value(-80)).current;
  useEffect(() => {
    if (!msg) return;
    Animated.spring(y, { toValue: 0, useNativeDriver: true }).start();
    const id = setTimeout(() => Animated.timing(y, { toValue: -80, duration: 250, useNativeDriver: true }).start(), 3200);
    return () => clearTimeout(id);
  }, [msg]);
  if (!msg) return null;
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 50, alignSelf: 'center', maxWidth: '90%', backgroundColor: '#1C1C1E', borderRadius: 16, paddingVertical: 12, paddingHorizontal: 18, transform: [{ translateY: y }] }}>
      <Text style={{ color: '#fff', fontWeight: '600', textAlign: 'center' }}>{msg.text}</Text>
    </Animated.View>
  );
}

function Page({ children }) {
  const o = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(o, { toValue: 1, duration: 280, useNativeDriver: true }).start(); }, []);
  return <Animated.View style={{ flex: 1, opacity: o, transform: [{ translateY: o.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>{children}</Animated.View>;
}

function Root() {
  const { c, t, state, banner } = useStore();
  const [tab, setTab] = useState('planner');
  const [welcome, setWelcome] = useState(true);
  const [msg, setMsg] = useState(null);
  const toast = text => setMsg({ text, id: Date.now() });
  useEffect(() => { if (banner) toast(t(banner.key)); }, [banner]);

  const tabs = [['planner', 'list-outline'], ['settings', 'settings-outline'], ['timer', 'timer-outline']];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={state.theme === 'dark' ? 'light' : 'dark'} />
      {!state.user ? <Register onDone={() => { setTab('planner'); setWelcome(true); }} /> : (
        <>
          <View style={{ flex: 1 }}>
            <Page key={tab}>
              {tab === 'planner' && <Planner toast={toast} />}
              {tab === 'settings' && <Settings toast={toast} goPlanner={() => setTab('planner')} />}
              {tab === 'timer' && <TimerScreen />}
            </Page>
          </View>
          <View style={{ flexDirection: 'row', backgroundColor: c.card, borderTopWidth: 1, borderTopColor: c.line, paddingTop: 8, paddingBottom: 4 }}>
            {tabs.map(([k, ic]) => (
              <Pressable key={k} onPress={() => { tap(); setTab(k); }} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }} accessibilityRole="tab">
                <Ionicons name={ic} size={26} color={tab === k ? c.acc : c.sub} />
                <Text style={{ fontSize: 11, fontWeight: '600', color: tab === k ? c.acc : c.sub, marginTop: 2 }}>{t(k)}</Text>
              </Pressable>
            ))}
          </View>
          {welcome && <Welcome onEnd={() => setWelcome(false)} />}
        </>
      )}
      <Toast msg={msg} key={msg ? msg.id : 'none'} />
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><StoreProvider><Root /></StoreProvider></SafeAreaProvider>;
}
