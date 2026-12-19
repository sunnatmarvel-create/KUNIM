import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useStore, DURS, BRK, dayKey } from '../store';
import { Card, Btn, Bar, Title, Sub, tap } from '../components/ui';

const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

export default function TimerScreen() {
  const { c, t, state, update, remaining, timerStart, timerPause, timerReset } = useStore();
  const [, force] = useState(0);
  useEffect(() => { const i = setInterval(() => force(n => n + 1), 250); return () => clearInterval(i); }, []);

  const x = state.timer, isBrk = x.phase === 'break', idle = x.status === 'idle' && !isBrk;
  const total = (isBrk ? BRK : state.dur) * 60, r = remaining();
  const prog = x.status === 'idle' ? 0 : 1 - r / total, R = 120, C = 2 * Math.PI * R;
  const col = isBrk ? c.warn : c.acc;
  const st = state.log[dayKey(Date.now())] || { min: 0, n: 0 };
  const hm = m => (m >= 60 ? Math.floor(m / 60) + ' ' + t('h') + ' ' + (m % 60) + ' ' + t('m') : m + ' ' + t('m'));

  return (
    <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
      <Title>{t('timer')}</Title>
      <Sub>{t('selDur')}</Sub>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 14 }}>
        {DURS.map(d => (
          <Pressable key={d} disabled={!idle} onPress={() => { tap(); update({ dur: d }); }}
            style={{ paddingVertical: 9, paddingHorizontal: 14, borderRadius: 20, backgroundColor: state.dur === d ? c.acc : c.card, opacity: idle ? 1 : 0.4 }}>
            <Text style={{ color: state.dur === d ? '#fff' : c.text, fontWeight: '700' }}>{d} {t('m')}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ alignSelf: 'center', width: 270, height: 270, marginBottom: 18 }}>
        <Svg width={270} height={270} viewBox="0 0 270 270">
          <G rotation="-90" origin="135, 135">
            <Circle cx={135} cy={135} r={R} stroke={c.line} strokeWidth={12} fill="none" />
            <Circle cx={135} cy={135} r={R} stroke={col} strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - prog)} />
          </G>
        </Svg>
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: c.sub, fontWeight: '700', letterSpacing: 1, fontSize: 13, textTransform: 'uppercase' }}>{isBrk ? t('brk') : t('study')}</Text>
          <Text style={{ color: c.text, fontSize: 58, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{fmt(r)}</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 18 }}>
        {x.status === 'idle' && <Btn style={{ flex: 1 }} label={t('start')} onPress={timerStart} />}
        {x.status === 'running' && <Btn style={{ flex: 1 }} kind="secondary" label={t('pause')} onPress={timerPause} />}
        {x.status === 'paused' && <Btn style={{ flex: 1 }} label={t('resume')} onPress={timerStart} />}
        {x.status !== 'idle' && <Btn style={{ flex: 1 }} kind="secondary" label={t('rst')} onPress={timerReset} />}
      </View>
      <Card>
        <Text style={{ color: c.text, fontWeight: '700' }}>{t('today')}</Text>
        <View style={{ flexDirection: 'row', marginTop: 12 }}>
          {[[hm(st.min), t('sTime')], [st.n, t('sess')], [st.min, t('mins')]].map(([a, b], i) => (
            <View key={i} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ color: c.text, fontSize: 20, fontWeight: '800' }}>{a}</Text>
              <Text style={{ color: c.sub, fontSize: 12 }}>{b}</Text>
            </View>
          ))}
        </View>
        <Bar pct={Math.min(100, Math.round(st.min / 120 * 100))} />
        <Text style={{ color: c.sub, fontSize: 13, marginTop: 6 }}>{t('goal')}</Text>
      </Card>
    </ScrollView>
  );
}
