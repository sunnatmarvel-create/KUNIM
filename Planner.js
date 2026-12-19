import React, { useRef, useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Modal, Animated, KeyboardAvoidingView, Platform, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store';
import { Card, Btn, Field, Bar, Title, Sub, tap } from '../components/ui';

const pad = n => String(n).padStart(2, '0');

function Row({ task, onToggle, onEdit, onDelete }) {
  const { c } = useStore();
  const sc = useRef(new Animated.Value(1)).current, op = useRef(new Animated.Value(task.done ? 0.45 : 1)).current;
  useEffect(() => { Animated.timing(op, { toValue: task.done ? 0.45 : 1, duration: 300, useNativeDriver: true }).start(); }, [task.done]);
  const toggle = () => {
    Animated.sequence([Animated.spring(sc, { toValue: 1.3, useNativeDriver: true, speed: 40 }), Animated.spring(sc, { toValue: 1, useNativeDriver: true })]).start();
    tap(); onToggle();
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: c.line }}>
      <Pressable onPress={toggle} hitSlop={8}>
        <Animated.View style={{ transform: [{ scale: sc }], width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: task.done ? c.ok : c.sub, backgroundColor: task.done ? c.ok : 'transparent', alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
          {task.done ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
        </Animated.View>
      </Pressable>
      <Text style={{ width: 54, marginLeft: 12, marginTop: 2, fontWeight: '700', color: c.acc, fontVariant: ['tabular-nums'] }}>{task.time}</Text>
      <Animated.View style={{ flex: 1, opacity: op }}>
        <Text style={{ color: c.text, fontSize: 16, fontWeight: '600', textDecorationLine: task.done ? 'line-through' : 'none' }}>{task.title}</Text>
        {task.desc ? <Text style={{ color: c.sub, fontSize: 14 }}>{task.desc}</Text> : null}
      </Animated.View>
      <Pressable onPress={onEdit} hitSlop={8} style={{ padding: 6 }}><Ionicons name="create-outline" size={20} color={c.sub} /></Pressable>
      <Pressable onPress={onDelete} hitSlop={8} style={{ padding: 6 }}><Ionicons name="trash-outline" size={20} color={c.sub} /></Pressable>
    </View>
  );
}

function TaskSheet({ task, onClose, onSave }) {
  const { c, t } = useStore();
  const [title, setTitle] = useState(task ? task.title : '');
  const [desc, setDesc] = useState(task ? task.desc : '');
  const [hh, setHh] = useState(task ? task.time.slice(0, 2) : '09');
  const [mm, setMm] = useState(task ? task.time.slice(3) : '00');
  const [err, setErr] = useState('');
  const save = () => {
    if (!title.trim()) return setErr(t('eTitle'));
    const h = parseInt(hh, 10), m = parseInt(mm, 10);
    if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return setErr(t('eTime'));
    onSave({ title: title.trim(), desc: desc.trim(), time: pad(h) + ':' + pad(m) });
  };
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,.4)' }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={{ backgroundColor: c.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32 }}>
          <Text style={{ fontSize: 22, fontWeight: '800', color: c.text }}>{task ? t('editT') : t('add')}</Text>
          <Field label={t('title')} value={title} onChangeText={setTitle} />
          <Field label={t('desc')} value={desc} onChangeText={setDesc} multiline />
          <Text style={{ color: c.sub, fontSize: 13, fontWeight: '600', marginTop: 12, marginBottom: 6 }}>{t('time')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <TextInput value={hh} onChangeText={setHh} keyboardType="number-pad" maxLength={2} style={{ width: 70, textAlign: 'center', fontSize: 22, borderWidth: 1, borderColor: c.line, backgroundColor: c.card, color: c.text, borderRadius: 12, padding: 10 }} />
            <Text style={{ color: c.text, fontSize: 22, fontWeight: '700' }}>:</Text>
            <TextInput value={mm} onChangeText={setMm} keyboardType="number-pad" maxLength={2} style={{ width: 70, textAlign: 'center', fontSize: 22, borderWidth: 1, borderColor: c.line, backgroundColor: c.card, color: c.text, borderRadius: 12, padding: 10 }} />
          </View>
          <Text style={{ color: c.bad, minHeight: 22, marginTop: 8 }}>{err}</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn style={{ flex: 1 }} kind="secondary" label={t('cancel')} onPress={onClose} />
            <Btn style={{ flex: 1 }} label={t('save')} onPress={save} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function Planner({ toast }) {
  const { c, t, state, update } = useStore();
  const [sheet, setSheet] = useState(null); // null | {task?}
  const tasks = [...state.tasks].sort((a, b) => a.time.localeCompare(b.time));
  const done = tasks.filter(x => x.done).length, pct = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  const ds = new Date().toLocaleDateString(t('locale'), { weekday: 'long', day: 'numeric', month: 'long' });
  const setTasks = tasks2 => update({ tasks: tasks2 });
  const onSave = f => {
    if (sheet.task) setTasks(state.tasks.map(x => x.id === sheet.task.id ? { ...x, ...f } : x));
    else setTasks([...state.tasks, { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), done: false, ...f }]);
    setSheet(null); toast(t('saved'));
  };
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 110 }}>
        <Title>{t('planner')}</Title>
        <Sub>{ds}</Sub>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: c.text, fontWeight: '700' }}>{t('prog')}</Text>
            <Text style={{ color: c.ok, fontWeight: '700' }}>{pct}%</Text>
          </View>
          <Bar pct={pct} />
          <Text style={{ color: c.sub, fontSize: 13, marginTop: 6 }}>{done} / {tasks.length}</Text>
        </Card>
        <Card>
          {tasks.length === 0 ? <Text style={{ color: c.sub, textAlign: 'center', paddingVertical: 24 }}>{t('none')}</Text> :
            tasks.map(x => (
              <Row key={x.id} task={x}
                onToggle={() => setTasks(state.tasks.map(k => k.id === x.id ? { ...k, done: !k.done } : k))}
                onEdit={() => setSheet({ task: x })}
                onDelete={() => { setTasks(state.tasks.filter(k => k.id !== x.id)); toast(t('del2')); }} />
            ))}
        </Card>
      </ScrollView>
      <Pressable onPress={() => { tap(); setSheet({}); }} accessibilityLabel={t('add')}
        style={{ position: 'absolute', right: 20, bottom: 20, width: 58, height: 58, borderRadius: 29, backgroundColor: c.acc, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: c.acc, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }}>
        <Ionicons name="add" size={32} color="#fff" />
      </Pressable>
      {sheet ? <TaskSheet task={sheet.task} onClose={() => setSheet(null)} onSave={onSave} /> : null}
    </View>
  );
}
