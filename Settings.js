import React from 'react';
import { View, Text, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useStore } from '../store';
import { LANGS } from '../i18n';
import { Card, Seg, Btn, Title, Sub } from '../components/ui';
import ProfileForm from '../components/ProfileForm';

export default function Settings({ toast, goPlanner }) {
  const { c, t, state, update, lang, resetAll } = useStore();
  const confirmReset = () => Alert.alert(t('rT'), t('rM'), [
    { text: t('cancel'), style: 'cancel' },
    { text: t('reset'), style: 'destructive', onPress: () => { resetAll(); goPlanner(); } },
  ]);
  const row = (a, b) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
      <Text style={{ color: c.text, fontSize: 16 }}>{a}</Text><Text style={{ color: c.sub }}>{b}</Text>
    </View>
  );
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Title>{t('settings')}</Title><Sub> </Sub>
        <Card><Text style={{ color: c.text, fontWeight: '700', marginBottom: 10 }}>{t('lang')}</Text>
          <Seg options={LANGS} value={lang} onChange={v => update({ lang: v })} /></Card>
        <Card><Text style={{ color: c.text, fontWeight: '700', marginBottom: 10 }}>{t('look')}</Text>
          <Seg options={[{ v: 'light', l: '☀️ ' + t('light') }, { v: 'dark', l: '🌙 ' + t('dark') }]} value={state.theme} onChange={v => update({ theme: v })} /></Card>
        <Card><Text style={{ color: c.text, fontWeight: '700' }}>{t('prof')}</Text>
          <ProfileForm key={lang} initial={state.user} label={t('save')} onSubmit={u => { update({ user: u }); toast(t('saved')); }} /></Card>
        <Card>
          {row(t('about'), 'KUNIM')}
          <Text style={{ color: c.sub, fontSize: 14, marginBottom: 6 }}>{t('abT')}</Text>
          {row(t('ver'), '1.0.0')}
        </Card>
        <Btn kind="danger" label={t('reset')} onPress={confirmReset} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
