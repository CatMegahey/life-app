import React from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { Eyebrow, Mu, Row, Screen, T, Toggle } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { useToast } from '../ui/Toast';

export default function Settings() {
  const { state, actions } = useStore();
  const nav = useNav();
  const toast = useToast();
  const st = state.settings;
  const alc = state.habits.find((h) => h.templateId === 'no-alcohol');
  const rest = `${Math.floor(st.restSec / 60)}:${String(st.restSec % 60).padStart(2, '0')}`;
  const nextRest = st.restSec >= 180 ? 60 : st.restSec + 30;
  const later = (what: string) => () => toast(`${what} is not in this prototype yet`);

  const startOver = () => Alert.alert('Start over?', 'This clears everything on this phone and goes back to the welcome screen.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Start over', style: 'destructive', onPress: () => { actions.startOver(); nav.resetTo([{ name: 'welcome' }]); } },
  ]);
  const demo = () => Alert.alert('Load Cat\'s demo data?', 'Replaces what is on this phone with the sample data from the designs.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Load demo', onPress: () => { actions.loadDemo(); nav.home('today'); } },
  ]);

  return (
    <Screen title="Profile and settings">
      <Row>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#FFFFFF', fontFamily: F.bold, fontSize: 20 }}>C</Text>
        </View>
        <View>
          <T style={{ fontFamily: F.semi, fontSize: 17 }}>Cat</T>
          <Mu>{state.demo ? 'Using Steady since November' : 'New to Steady'} · {state.habits.length} habits</Mu>
        </View>
      </Row>

      <Group title="Messages and reminders">
        <Item label="Daily message" value={st.messageTime} onPress={later('Changing the time')} />
        <Item label="Your why" value="Edit" onPress={() => nav.push({ name: 'why', params: { editing: true } })} />
        <Item label="Weekly summary" value="Sunday 18:00" onPress={() => nav.push({ name: 'week' })} />
      </Group>
      <Group title="Training">
        <Item label="Schedule and split" value={`${st.trainDays.filter(Boolean).length} days`} onPress={() => nav.push({ name: 'trainingSetup', params: { editing: true } })} />
        <Item label="Units" value="kg" />
        <Item label="Default rest timer" value={rest} onPress={() => actions.updateSettings({ restSec: nextRest })} hint="Tap to change" />
        <Row style={rowStyle}>
          <T style={{ flex: 1, fontFamily: F.medium }}>Allow 10-minute versions</T>
          <Toggle label="Allow 10-minute versions" value={st.allowFloor} onChange={(v) => actions.updateSettings({ allowFloor: v })} />
        </Row>
      </Group>
      <Group title="Insights">
        <Item label="Currency" value="€ EUR" />
        <Item label="Baseline answers" value={alc ? `${alc.baseline.perWeek ?? 0} drinks · €${(alc.baseline.costPerUnit ?? 0).toFixed(2)}` : 'None'} onPress={later('Editing baselines')} />
        <Item label="Body-change facts" value="On" />
      </Group>
      <Group title="Data">
        <Item label="Apple Health" value="Not connected" onPress={later('Apple Health')} />
        <Item label="Freeweight import" value={state.workouts.some((w) => w.source === 'freeweight') ? `Done · ${state.workouts.filter((w) => w.source === 'freeweight').length} workouts` : 'Not imported'} />
        <Item label="Export my data" value="CSV" onPress={later('Export')} />
      </Group>
      <Group title="Prototype">
        <Item label="Load Cat's demo data" value="" onPress={demo} />
        <Item label="Start over from Welcome" value="" onPress={startOver} danger />
      </Group>
      <Mu>Everything is private in this version. Sharing with friends comes later.</Mu>
    </Screen>
  );
}

const rowStyle = { minHeight: 52, paddingHorizontal: 16, borderTopWidth: 1, borderColor: C.line };

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Eyebrow>{title}</Eyebrow>
      <View style={{ backgroundColor: C.surface, borderRadius: 20, overflow: 'hidden' }}>
        <View style={{ marginTop: -1 }}>{children}</View>
      </View>
    </View>
  );
}

function Item({ label, value, onPress, danger, hint }: { label: string; value: string; onPress?: () => void; danger?: boolean; hint?: string }) {
  return (
    <Pressable accessibilityRole={onPress ? 'button' : 'text'} accessibilityHint={hint} disabled={!onPress} onPress={onPress}
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 8 }, rowStyle, pressed && { backgroundColor: C.bg }]}>
      <T style={{ flex: 1, fontFamily: F.medium, color: danger ? C.slip : C.ink }}>{label}</T>
      <Mu style={{ fontSize: 14 }}>{value}</Mu>
      {onPress ? <Icon name="chevron" size={16} color={C.muted} /> : null}
    </Pressable>
  );
}
