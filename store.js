import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { Appearance, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { T } from './i18n';
import { palette } from './theme';
import * as N from './notifications';

export const KEY = 'kunim_v1';
export const BRK = 5;
export const DURS = [25, 30, 35, 40, 50, 60];
export const dayKey = ms => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const base = () => ({
  user: null, lang: 'en', theme: Appearance.getColorScheme() === 'dark' ? 'dark' : 'light',
  tasks: [], dur: 25, log: {}, timer: { phase: 'study', status: 'idle', endAt: 0, rem: 0 },
});

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ children }) {
  const [state, setState] = useState(null);
  const [banner, setBanner] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    (async () => {
      let d = {};
      try { d = JSON.parse(await AsyncStorage.getItem(KEY)) || {}; } catch (e) {}
      const s = { ...base(), ...d };
      ref.current = s; setState(s); N.setup();
    })();
  }, []);
  useEffect(() => { if (state) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}); }, [state]);

  const update = useCallback(p => { const n = { ...ref.current, ...p }; ref.current = n; setState(n); }, []);

  // Timer recovery: all phases are derived from stored timestamps, never from UI ticks.
  const advance = useCallback(() => {
    const s = ref.current; if (!s) return;
    let x = s.timer;
    if (x.status !== 'running' || Date.now() < x.endAt) return;
    const log = { ...s.log }; let msg = null;
    while (x.status === 'running' && Date.now() >= x.endAt) {
      if (x.phase === 'study') { x = { ...x, phase: 'break', endAt: x.endAt + BRK * 60000 }; msg = 'bS'; }
      else {
        const k = dayKey(x.endAt), d = log[k] || { min: 0, n: 0 };
        log[k] = { min: d.min + s.dur, n: d.n + 1 };
        x = { phase: 'study', status: 'idle', endAt: 0, rem: 0 }; msg = 'bE';
      }
    }
    update({ timer: x, log });
    setBanner({ key: msg, id: Date.now() });
  }, [update]);

  useEffect(() => {
    const i = setInterval(advance, 500);
    const sub = AppState.addEventListener('change', a => { if (a === 'active') advance(); });
    return () => { clearInterval(i); sub.remove(); };
  }, [advance]);

  const secs = ph => (ph === 'study' ? ref.current.dur : BRK) * 60;
  const remaining = () => {
    const x = ref.current.timer;
    return x.status === 'running' ? Math.max(0, Math.round((x.endAt - Date.now()) / 1000)) : x.status === 'paused' ? x.rem : secs(x.phase);
  };
  const timerStart = () => {
    const s = ref.current, x = s.timer; N.ask();
    const endAt = Date.now() + (x.status === 'paused' ? x.rem : secs(x.phase)) * 1000, L = T[s.lang];
    update({ timer: { ...x, status: 'running', endAt } });
    N.schedule(x.phase === 'study' ? [{ at: endAt, body: L.bS }, { at: endAt + BRK * 60000, body: L.bE }] : [{ at: endAt, body: L.bE }]);
  };
  const timerPause = () => {
    const x = ref.current.timer;
    update({ timer: { ...x, status: 'paused', rem: Math.max(0, Math.round((x.endAt - Date.now()) / 1000)) } }); N.cancel();
  };
  const timerReset = () => { update({ timer: { phase: 'study', status: 'idle', endAt: 0, rem: 0 } }); N.cancel(); };
  const resetAll = async () => { N.cancel(); try { await AsyncStorage.removeItem(KEY); } catch (e) {} const s = base(); ref.current = s; setState(s); };

  if (!state) return null;
  const lang = state.lang;
  const value = {
    state, update, c: palette[state.theme], t: k => T[lang][k], lang,
    banner, remaining, timerStart, timerPause, timerReset, resetAll,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
