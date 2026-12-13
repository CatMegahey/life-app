import React, { createContext, useContext, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { OnboardingChoices, useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { BackButton, Card, DayPicker, Eyebrow, H1, H2, Mu, Primary, Row, Secondary, T, TextButton, Toggle, s as ks } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { DEFAULT_WHY } from '../data/seed';
import { importWorkoutCsv } from '../data/importCsv';
import { pickText } from '../files';

// ---------- draft shared by the four onboarding steps ----------
const initialDraft: OnboardingChoices = {
  picks: ['train', 'no-alcohol', 'read-20'], imported: [], importedExercises: [], trainDays: [1, 0, 1, 0, 1, 0, 0], split: 'ppl', allowFloor: true,
  why: DEFAULT_WHY, messageTime: '08:00', drinksPerWeek: 12, costPerDrink: 5.5,
};
const DraftCtx = createContext<{ d: OnboardingChoices; set: (p: Partial<OnboardingChoices>) => void }>({ d: initialDraft, set: () => {} });
export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [d, setD] = useState(initialDraft);
  return <DraftCtx.Provider value={{ d, set: (p) => setD((x) => ({ ...x, ...p })) }}>{children}</DraftCtx.Provider>;
}
const useDraft = () => useContext(DraftCtx);

function Steps({ n }: { n: number }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Step ${n} of 3`} style={{ flexDirection: 'row', gap: 6 }}>
      {[1, 2, 3].map((i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= n ? C.green : C.line }} />)}
    </View>
  );
}

function StepScreen({ step, title, sub, children, cta, onCta, showBack = true, ctaDisabled }: { step?: number; title: string; sub?: string; children: React.ReactNode; cta: string; onCta: () => void; showBack?: boolean; ctaDisabled?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }} keyboardShouldPersistTaps="handled">
        <Row>{showBack ? <BackButton /> : null}<View style={{ flex: 1 }}>{step ? <Steps n={step} /> : null}</View></Row>
        <View style={{ gap: 6 }}>
          <H1>{title}</H1>
          {sub ? <Mu style={{ fontSize: 14 }}>{sub}</Mu> : null}
        </View>
        {children}
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 12 }}>
        <Primary label={cta} onPress={onCta} disabled={ctaDisabled} />
      </View>
    </View>
  );
}

// ---------- 1. Welcome ----------
export function Welcome() {
  const nav = useNav();
  const { actions } = useStore();
  const insets = useSafeAreaInsets();
  const restore = async () => {
    try {
      const f = await pickText(['application/json', 'text/plain', '*/*']);
      if (!f) return;
      actions.restoreBackup(f.text);
      nav.resetTo([]);
      nav.home('today');
    } catch (e: any) {
      Alert.alert("Couldn't restore", e?.message ?? 'Something went wrong reading that file.');
    }
  };
  const points = [
    { badge: '✓', text: 'Finish a workout and your training habit ticks itself off' },
    { badge: '½', text: 'Busy day? A 10-minute session still keeps your streak' },
    { badge: '↗', text: 'A slip is logged honestly and never wipes your history' },
  ];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.green }} contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 40, paddingHorizontal: 24, paddingBottom: insets.bottom + 20, gap: 28 }}>
      <View style={{ gap: 14 }}>
        <StatusBar style="light" />
        <Text style={{ fontFamily: F.displayBold, fontSize: 20, color: C.amber }}>Steady</Text>
        <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 34, lineHeight: 38, color: '#FFFFFF', letterSpacing: -0.5 }}>Train, and see what your habits are doing for you.</Text>
        <Text style={{ fontFamily: F.body, fontSize: 16, lineHeight: 23, color: C.greenInk2 }}>Log workouts and the habits around them in one place. Every day you get one reason to keep going, in your own numbers.</Text>
      </View>
      <View style={{ gap: 14 }}>
        {points.map((p) => (
          <Row key={p.badge}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.bold, color: C.amber, fontSize: 16 }}>{p.badge}</Text>
            </View>
            <Text style={{ flex: 1, fontFamily: F.medium, fontSize: 15, lineHeight: 21, color: '#FFFFFF' }}>{p.text}</Text>
          </Row>
        ))}
      </View>
      <View style={{ flex: 1 }} />
      <View style={{ gap: 10 }}>
        <Primary label="Continue with Apple" onPress={() => nav.push({ name: 'pickHabits' })} style={{ backgroundColor: C.amber }} textStyle={{ color: C.ink }} />
        <Secondary label="Continue with Google" onPress={() => nav.push({ name: 'pickHabits' })} />
        <Secondary label="Sign up with email" onPress={() => nav.push({ name: 'pickHabits' })} />
        <TextButton label="Restore from a backup" onPress={restore} style={{ alignSelf: 'center' }} textStyle={{ color: '#FFFFFF' }} />
        <TextButton label="Look around with demo data" onPress={async () => { await actions.loadDemo(); nav.resetTo([]); nav.home('today'); }} style={{ alignSelf: 'center' }} textStyle={{ color: C.greenInk }} />
      </View>
    </ScrollView>
  );
}

// ---------- 2. Pick habits ----------
const GROUPS: [string, [string, string, string][]][] = [
  ['Training', [['train', 'Train 3× a week', 'Logs itself from your workouts'], ['pushups-100', '100 push-ups a day', 'Challenge · 30 days']]],
  ['Quit', [['no-alcohol', 'No alcohol', 'Money and calories saved'], ['no-sugar', 'No added sugar', 'Days clean, cravings timeline']]],
  ['Build', [['read-20', 'Read 20 minutes', 'Pages and books per year'], ['steps-10k', '10,000 steps', 'From Apple Health later'], ['phone-22', 'Phone away by 22:00', 'Evening reminder']]],
];

export function PickHabits() {
  const nav = useNav();
  const { d, set } = useDraft();
  const toggle = (id: string) => set({ picks: d.picks.includes(id) ? d.picks.filter((x) => x !== id) : [...d.picks, id] });
  const c = d.picks.length;
  return (
    <StepScreen step={1} title="What do you want to change?" sub="Start with one to three. You can add more any time." cta="Continue" ctaDisabled={!c}
      onCta={() => nav.push(d.picks.includes('train') ? { name: 'trainingSetup' } : { name: 'why' })}>
      {GROUPS.map(([g, items]) => (
        <View key={g} style={{ gap: 8 }}>
          <Eyebrow>{g}</Eyebrow>
          {items.map(([id, name, meta]) => {
            const on = d.picks.includes(id);
            return (
              <Pressable key={id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggle(id)}
                style={{ backgroundColor: C.surface, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderColor: on ? C.green : C.line }}>
                <View style={{ flex: 1 }}>
                  <T style={{ fontFamily: F.semi }}>{name}</T>
                  <Mu>{meta}</Mu>
                </View>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: on ? C.green : C.surface, borderWidth: 2, borderColor: on ? C.green : C.lineStrong, alignItems: 'center', justifyContent: 'center' }}>
                  {on ? <Icon name="check" size={16} color="#FFFFFF" stroke={3} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
      <Mu style={{ textAlign: 'center' }}>{c} selected{c > 3 ? ' · that is a lot to start with' : ''}</Mu>
    </StepScreen>
  );
}

// ---------- 3. Training setup (also used from Settings to edit) ----------
const SPLITS: [OnboardingChoices['split'], string, string][] = [
  ['ppl', 'Push, Pull, Legs', 'Your Freeweight routines, one per day'],
  ['ul', 'Upper, Lower', 'Two routines, alternating'],
  ['fb', 'Full body', 'One routine, every session'],
];

export function TrainingSetup({ editing }: { editing?: boolean }) {
  const nav = useNav();
  const { state, actions } = useStore();
  const draft = useDraft();
  const [local, setLocal] = useState({ trainDays: state.settings.trainDays, split: state.settings.split, allowFloor: state.settings.allowFloor });
  const d = editing ? { ...draft.d, ...local } : draft.d;
  const set = (p: Partial<OnboardingChoices>) => (editing ? setLocal((x) => ({ ...x, ...p })) : draft.set(p));
  const count = d.trainDays.filter(Boolean).length;
  const [importing, setImporting] = useState(false);
  const importCsv = async () => {
    try {
      setImporting(true);
      const f = await pickText(['text/csv', 'text/comma-separated-values', 'text/plain', '*/*']);
      if (!f) return;
      const r = importWorkoutCsv(f.text, []);
      if (!r.workouts.length) throw new Error('No workouts found in that file.');
      draft.set({ imported: r.workouts, importedExercises: r.exercises });
    } catch (e: any) {
      Alert.alert("Couldn't import", e?.message ?? 'Something went wrong reading that file.');
    } finally { setImporting(false); }
  };
  const nImp = draft.d.imported.length;

  const save = () => {
    if (editing) { actions.updateSettings({ trainDays: d.trainDays, split: d.split, allowFloor: d.allowFloor }); nav.pop(); }
    else nav.push({ name: 'why' });
  };

  return (
    <StepScreen step={editing ? undefined : 2} title={editing ? 'Your training' : 'Set up your training'} sub={`Your routines become the schedule for “Train ${count}× a week”.`} cta={editing ? 'Save' : 'Continue'} onCta={save} ctaDisabled={!count}>
      {!editing ? (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.dark, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.displayBold, color: C.amber }}>FW</Text>
          </View>
          <View style={{ flex: 1 }}>
            <T style={{ fontFamily: F.semi }}>Bring your Freeweight data</T>
            <Mu>{nImp ? `${nImp} workouts ready to bring in` : 'In Freeweight: Settings → Download CSV. Hevy and Strong files work too.'}</Mu>
          </View>
          <Pressable accessibilityRole="button" disabled={importing} onPress={importCsv}
            style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center', backgroundColor: nImp ? C.greenSoft : C.green }}>
            <Text style={{ fontFamily: F.bold, color: nImp ? C.green : '#FFFFFF' }}>{importing ? '…' : nImp ? 'Imported' : 'Import'}</Text>
          </Pressable>
        </Card>
      ) : null}
      <View style={{ gap: 8 }}>
        <H2>Which days do you train?</H2>
        <DayPicker days={d.trainDays} onToggle={(i) => set({ trainDays: d.trainDays.map((x, j) => (j === i ? (x ? 0 : 1) : x)) })} />
        <Mu>{count} days a week</Mu>
      </View>
      <View style={{ gap: 8 }}>
        <H2>Split</H2>
        {SPLITS.map(([id, name, meta]) => (
          <Pressable key={id} accessibilityRole="radio" accessibilityState={{ selected: d.split === id }} onPress={() => set({ split: id })}
            style={{ backgroundColor: C.surface, borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: d.split === id ? C.green : C.line }}>
            <T style={{ fontFamily: F.semi }}>{name}</T>
            <Mu>{meta}</Mu>
          </Pressable>
        ))}
        {d.split !== 'ppl' ? <Mu>In this prototype every split uses the Push, Pull and Legs routines.</Mu> : null}
      </View>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: F.semi }}>Allow a 10-minute version</T>
          <Mu>On busy days it counts as partial and keeps your streak</Mu>
        </View>
        <Toggle label="Allow a 10-minute version" value={d.allowFloor} onChange={(v) => set({ allowFloor: v })} />
      </Card>
    </StepScreen>
  );
}

// ---------- 4. Your why (also used from Settings to edit) ----------
export function Why({ editing }: { editing?: boolean }) {
  const nav = useNav();
  const { state, actions } = useStore();
  const { d, set } = useDraft();
  const [why, setWhy] = useState(editing ? state.why : d.why);
  const [dpw, setDpw] = useState(String(d.drinksPerWeek));
  const [cpd, setCpd] = useState(d.costPerDrink.toFixed(2));
  const hasAlc = d.picks.includes('no-alcohol');

  const done = () => {
    if (editing) { actions.setWhy(why.trim() || state.why); nav.pop(); return; }
    const choices = { ...d, why, drinksPerWeek: parseFloat(dpw) || 0, costPerDrink: parseFloat(cpd.replace(',', '.').replace('€', '')) || 0 };
    set(choices);
    actions.finishOnboarding(choices);
    nav.resetTo([]);
    nav.home('today');
  };

  return (
    <StepScreen step={editing ? undefined : 3} title="Why are you doing this?" sub="The app plays this back on hard days and after a slip." cta={editing ? 'Save' : 'Start my first day'} onCta={done}>
      <View>
        <Text style={ks.label}>In your own words</Text>
        <TextInput value={why} onChangeText={setWhy} multiline style={[ks.input, { minHeight: 96, paddingTop: 12, textAlignVertical: 'top' }]} accessibilityLabel="Your why" />
      </View>
      {!editing && hasAlc ? (
        <Card style={{ gap: 10 }}>
          <H2>A few numbers for your insights</H2>
          <Mu>No alcohol · used to work out money and calories saved</Mu>
          <Row gap={10}>
            <View style={{ flex: 1 }}>
              <Text style={ks.label}>Drinks a week</Text>
              <TextInput value={dpw} onChangeText={setDpw} keyboardType="number-pad" style={ks.input} accessibilityLabel="Drinks a week" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={ks.label}>Cost per drink (€)</Text>
              <TextInput value={cpd} onChangeText={setCpd} keyboardType="decimal-pad" style={ks.input} accessibilityLabel="Cost per drink in euros" />
            </View>
          </Row>
        </Card>
      ) : null}
      {!editing ? (
        <Card style={{ gap: 10 }}>
          <T style={{ fontFamily: F.semi }}>Daily message</T>
          <Mu>One short reason a day, never a generic quote</Mu>
          <Text style={ks.label}>Daily message time</Text>
          <TextInput value={d.messageTime} onChangeText={(v) => set({ messageTime: v })} style={ks.input} accessibilityLabel="Daily message time" />
        </Card>
      ) : null}
    </StepScreen>
  );
}
