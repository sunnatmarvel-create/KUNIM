import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useStore } from '../store';
import { MONTHS } from '../i18n';
import { Field, Btn, tap } from './ui';

export function validDOB(d, m, y) {
  const dt = new Date(y, m - 1, d);
  return y >= 1900 && y <= new Date().getFullYear() && dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d && dt <= new Date();
}

export default function ProfileForm({ initial, label, onSubmit }) {
  const { c, t, lang } = useStore();
  const u = initial || {};
  const [first, setFirst] = useState(u.first || '');
  const [last, setLast] = useState(u.last || '');
  const [d, setD] = useState(u.d ? String(u.d) : '');
  const [m, setM] = useState(u.m || 1);
  const [y, setY] = useState(u.y ? String(u.y) : '');
  const [err, setErr] = useState('');

  const submit = () => {
    if (!first.trim() || !last.trim()) return setErr(t('eName'));
    if (!validDOB(+d, +m, +y)) return setErr(t('eDate'));
    setErr(''); onSubmit({ first: first.trim(), last: last.trim(), d: +d, m: +m, y: +y });
  };
  return (
    <View>
      <Field label={t('first')} value={first} onChangeText={setFirst} autoCapitalize="words" textContentType="givenName" />
      <Field label={t('last')} value={last} onChangeText={setLast} autoCapitalize="words" textContentType="familyName" />
      <Text style={{ color: c.sub, fontSize: 13, fontWeight: '600', marginTop: 12 }}>{t('dob')}</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Field style={{ flex: 1 }} placeholder={t('day')} value={d} onChangeText={setD} keyboardType="number-pad" maxLength={2} />
        <Field style={{ flex: 1 }} placeholder={t('year')} value={y} onChangeText={setY} keyboardType="number-pad" maxLength={4} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
        {MONTHS[lang].map((n, i) => (
          <Pressable key={i} onPress={() => { tap(); setM(i + 1); }}
            style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18, marginRight: 8, backgroundColor: m === i + 1 ? c.acc : c.line }}>
            <Text style={{ color: m === i + 1 ? '#fff' : c.text, fontWeight: '600' }}>{n}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <Text style={{ color: c.bad, minHeight: 22, marginTop: 8 }}>{err}</Text>
      <Btn label={label} onPress={submit} />
    </View>
  );
}
