import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { BackButton, Card, Eyebrow, H2, Mu, Primary, T, TextButton, s as ks } from '../ui/kit';
import { templateById } from '../data/catalog';
import { Baseline } from '../types';

export default function TemplatePreview({ id }: { id: string }) {
  const { state, actions } = useStore();
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const t = templateById(id)!;
  const [vals, setVals] = useState<Record<string, string>>(Object.fromEntries((t.baselineQ ?? []).map((q) => [q.key, q.value])));
  const already = state.habits.some((h) => h.templateId === id);
  const kindLine = `${t.kind === 'challenge' ? `Challenge · ${t.lengthDays} days` : 'Habit · open-ended'} · ${t.type}`;

  const start = (tomorrow: boolean) => {
    const b: Baseline = {};
    (t.baselineQ ?? []).forEach((q) => { const n = parseFloat((vals[q.key] ?? '').replace(',', '.')); if (!isNaN(n)) b[q.key] = n; });
    actions.addFromTemplate(id, b, tomorrow);
    nav.home('today');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24, gap: 16 }} keyboardShouldPersistTaps="handled">
        <View style={{ backgroundColor: C.green, paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 24, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, gap: 10 }}>
          <StatusBar style="light" />
          <BackButton bg="rgba(255,255,255,0.9)" />
          <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.greenInk, marginTop: 6 }}>{kindLine}</Text>
          <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 30, color: '#FFFFFF' }}>{t.name}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 15, lineHeight: 21, color: C.greenInk2 }}>{t.blurb}</Text>
        </View>
        <View style={{ paddingHorizontal: 20, gap: 16 }}>
          <Card style={{ gap: 12 }}>
            <Eyebrow>What you'll see</Eyebrow>
            {t.sees.map((x) => (
              <View key={x.big} style={{ flexDirection: 'row', gap: 10, alignItems: 'baseline' }}>
                <Text style={{ minWidth: 80, fontFamily: F.displayBold, fontSize: 18, color: C.ink }}>{x.big}</Text>
                <T style={{ flex: 1, fontSize: 14 }}>{x.text}</T>
              </View>
            ))}
          </Card>
          {t.milestones.length ? (
            <Card style={{ gap: 6 }}>
              <H2>Along the way</H2>
              {t.milestones.map((m) => <T key={m.day} style={{ fontSize: 14 }}><Text style={{ fontFamily: F.bold }}>{m.label}</Text>  {m.text}</T>)}
            </Card>
          ) : null}
          {t.later ? <Mu>{t.later}</Mu> : null}
          {t.baselineQ?.length && !already ? (
            <Card style={{ gap: 12 }}>
              <H2>Before you start</H2>
              {t.baselineQ.map((q) => (
                <View key={q.key}>
                  <Text style={ks.label}>{q.label}</Text>
                  <TextInput value={vals[q.key]} onChangeText={(v) => setVals({ ...vals, [q.key]: v })} keyboardType="decimal-pad" style={ks.input} accessibilityLabel={q.label} />
                </View>
              ))}
            </Card>
          ) : null}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 12, paddingTop: 8, gap: 4 }}>
        {already ? (
          <Primary label="Already in your habits" disabled />
        ) : (
          <>
            <Primary label="Start tomorrow" onPress={() => start(true)} />
            <TextButton label="or start today" onPress={() => start(false)} style={{ alignSelf: 'center' }} />
          </>
        )}
      </View>
    </View>
  );
}
