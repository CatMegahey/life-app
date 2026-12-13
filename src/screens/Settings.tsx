import React from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { Eyebrow, Mu, Row, Screen, T, Toggle } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { useToast } from '../ui/Toast';
import { pickText, shareText } from '../files';
import { importWorkoutCsv } from '../data/importCsv';
import { monthName } from '../dates';
import { TODAY } from '../engine';

export default function Settings() {
  const { state, actions } = useStore();
  const nav = useNav();
  const toast = useToast();
  const st = state.settings;
  const alc = state.habits.find((h) => h.templateId === 'no-alcohol');
  const rest = `${Math.floor(st.restSec / 60)}:${String(st.restSec % 60).padStart(2, '0')}`;
  const nextRest = st.restSec >= 180 ? 60 : st.restSec + 30;
  const later = (what: string) => () => toast(`${what} is not in this prototype yet`);

  const startOver = () => Alert.alert('Delete all your data?', 'This clears your habits, logs and workouts on this phone and goes back to the welcome screen. Make a backup first if you might want them back.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { actions.startOver(); nav.resetTo([{ name: 'welcome' }]); } },
  ]);
  const demo = async () => { await actions.loadDemo(); nav.home('today'); };
  const exitDemo = async () => { await actions.exitDemo(); nav.resetTo([]); nav.home('today'); };
  const backup = async () => {
    try { await shareText(`steady-backup-${TODAY}.json`, actions.backupJson(state), 'application/json', 'public.json'); }
    catch (e: any) { Alert.alert("Couldn't make a backup", e?.message ?? 'Something went wrong.'); }
  };
  const restore = async () => {
    try {
      const f = await pickText(['application/json', 'text/plain', '*/*']);
      if (!f) return;
      const go = () => {
        try { const r = actions.restoreBackup(f.text); toast(`Restored ${r.habits} habits and ${r.workouts} workouts`); nav.home('today'); }
        catch (e: any) { Alert.alert("Couldn't restore", e?.message); }
      };
      Alert.alert('Replace your data with this backup?', `Everything on this phone is replaced by ${f.name}.`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Restore', style: 'destructive', onPress: go }]);
    } catch (e: any) { Alert.alert("Couldn't restore", e?.message ?? 'Something went wrong reading that file.'); }
  };
  const importCsv = async () => {
    try {
      const f = await pickText(['text/csv', 'text/comma-separated-values', 'text/plain', '*/*']);
      if (!f) return;
      const r = importWorkoutCsv(f.text, state.workouts, state.customExercises);
      if (!r.workouts.length) { toast(r.skipped ? 'All of those workouts are already here' : 'No workouts found in that file'); return; }
      actions.addImportedWorkouts(r.workouts, r.exercises);
      toast(`Added ${r.workouts.length} workouts${r.skipped ? `, skipped ${r.skipped} already here` : ''}`);
    } catch (e: any) { Alert.alert("Couldn't import", e?.message ?? 'Something went wrong reading that file.'); }
  };
  const since = state.habits.reduce((a, h) => (h.startDate < a ? h.startDate : a), TODAY);
  const imported = state.workouts.filter((w) => w.source !== 'steady').length;

  return (
    <Screen title="Profile and settings">
      <Row>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#FFFFFF', fontFamily: F.bold, fontSize: 20 }}>C</Text>
        </View>
        <View>
          <T style={{ fontFamily: F.semi, fontSize: 17 }}>Cat</T>
          <Mu>{state.demo ? 'Demo data · ' : ''}{since < TODAY ? `Using Steady since ${monthName(since)}` : 'New to Steady'} · {state.habits.length} habits</Mu>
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
        {!state.demo ? (
          <>
            <Item label="Back up my data" value="File" onPress={backup} hint="Saves a file you can keep in Files, iCloud Drive or Google Drive" />
            <Item label="Restore from a backup" value="" onPress={restore} />
            <Item label="Import workouts" value={imported ? `${imported} imported` : 'CSV'} onPress={importCsv} hint="Freeweight, Hevy or Strong CSV export" />
          </>
        ) : null}
      </Group>
      <Mu>Your data lives on this phone, inside Expo Go. Deleting Expo Go deletes it, so make a backup now and then.</Mu>
      <Group title="Demo">
        {state.demo ? (
          <>
            <Item label="Back to my data" value="" onPress={exitDemo} />
            <Item label="Reset the demo story" value="" onPress={() => { actions.resetDemo(); toast('Demo reset to 14 December'); }} />
          </>
        ) : (
          <>
            <Item label="Look around with demo data" value="" onPress={demo} hint="Your own data is kept separately" />
            <Item label="Delete all my data" value="" onPress={startOver} danger />
          </>
        )}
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
