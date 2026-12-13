import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useNav } from '../nav';
import { useStore } from '../store';
import { C, F, shadow } from '../theme';
import { H1, H2, Mu, Secondary, TabScreen, s as ks } from '../ui/kit';
import { PROGRAMS, TEMPLATES } from '../data/catalog';

export default function Discover() {
  const nav = useNav();
  const { state } = useStore();
  const [q, setQ] = useState('');
  const match = (name: string, meta: string) => (name + ' ' + meta).toLowerCase().includes(q.trim().toLowerCase());
  const has = (id: string) => state.habits.some((h) => h.templateId === id);
  const groups: { title: string; items: { id: string; badge: string; name: string; meta: string; onPress: () => void; tint: string }[] }[] = [
    { title: 'Training programs', items: PROGRAMS.map((p) => ({ ...p, tint: C.greenSoft, onPress: () => nav.push({ name: 'trainingSetup', params: { editing: true } }) })) },
    ...(['Challenges', 'Quit', 'Build'] as const).map((cat) => ({
      title: cat,
      items: TEMPLATES.filter((t) => t.category === cat).map((t) => ({ id: t.id, badge: t.badge, name: t.name, meta: has(t.id) ? 'In your habits' : t.meta, tint: t.tint, onPress: () => nav.push({ name: 'template', params: { id: t.id } }) })),
    })),
  ];

  return (
    <TabScreen>
      <H1>Discover</H1>
      <TextInput value={q} onChangeText={setQ} placeholder="Habits, challenges, programs" placeholderTextColor={C.muted} style={ks.input} accessibilityLabel="Search habits, challenges and programs" />
      {groups.map((g) => {
        const items = g.items.filter((i) => match(i.name, i.meta));
        if (!items.length) return null;
        return (
          <View key={g.title} style={{ gap: 10 }}>
            <H2>{g.title}</H2>
            {items.map((i) => (
              <Pressable key={i.id} accessibilityRole="link" onPress={i.onPress}
                style={[{ backgroundColor: C.surface, borderRadius: 18, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }, shadow]}>
                <View style={{ width: 50, height: 50, borderRadius: 14, backgroundColor: i.tint, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.displayBold, fontSize: i.badge.length > 3 ? 12 : 16, color: C.ink }}>{i.badge}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>{i.name}</Text>
                  <Mu>{i.meta}</Mu>
                </View>
              </Pressable>
            ))}
          </View>
        );
      })}
      <Secondary label="Create your own" onPress={() => nav.push({ name: 'create' })} />
      <Mu style={{ textAlign: 'center' }}>Everything is private in this version. Sharing with friends comes later.</Mu>
    </TabScreen>
  );
}
