import React from 'react';
import { ScrollView, Text, KeyboardAvoidingView, Platform } from 'react-native';
import { useStore } from '../store';
import { LANGS } from '../i18n';
import { Card, Seg, Sub } from '../components/ui';
import ProfileForm from '../components/ProfileForm';

export default function Register({ onDone }) {
  const { c, t, state, update, lang } = useStore();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 40 }} keyboardShouldPersistTaps="handled">
        <Text style={{ fontSize: 44, fontWeight: '900', letterSpacing: 4, color: c.acc, textAlign: 'center' }}>KUNIM</Text>
        <Text style={{ fontSize: 26, fontWeight: '800', color: c.text, textAlign: 'center', marginTop: 18 }}>{t('regT')}</Text>
        <Sub style={{ textAlign: 'center' }}>{t('regS')}</Sub>
        <Seg options={LANGS} value={lang} onChange={v => update({ lang: v })} />
        <Card style={{ marginTop: 16 }}>
          <ProfileForm key={lang} label={t('go')} onSubmit={u => { update({ user: u }); onDone(); }} />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
