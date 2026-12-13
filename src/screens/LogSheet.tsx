import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { BackButton, H2, Mu, Primary, Row, s as ks, T, TextButton } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { logOn, quitNumbers, TODAY } from '../engine';
import { addDays, fmtLong } from '../dates';
import { Mood, Result } from '../types';

export default function LogSheet() {
  const nav = useNav();
  const sheet = nav.sheet;
  return (
    <Modal visible={!!sheet} transparent animationType="slide" onRequestClose={nav.closeSheet}>
      {sheet ? <SheetBody key={sheet.params.habitId + (sheet.params.date ?? '')} habitId={sheet.params.habitId} initialDate={sheet.params.date ?? TODAY} /> : null}
    </Modal>
  );
}

function SheetBody({ habitId, initialDate }: { habitId: string; initialDate: string }) {
  const { state, actions } = useStore();
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const h = state.habits.find((x) => x.id === habitId)!;
  const [date, setDate] = useState(initialDate);
  const existing = logOn(state, h.id, date);

  const defaultPick: Result = existing?.result ?? (h.type === 'target' ? 'partial' : 'success');
  const [pick, setPick] = useState<Result>(defaultPick);
  const [count, setCount] = useState(existing?.result === 'slip' ? existing.value ?? 1 : 1);
  const [amount, setAmount] = useState(String(existing?.value ?? 0));
  const [note, setNote] = useState(existing?.note ?? '');
  const [mood, setMood] = useState<Mood | undefined>(existing?.mood);

  const switchDate = (d: string) => {
    const l = logOn(state, h.id, d);
    setDate(d);
    setPick(l?.result ?? (h.type === 'target' ? 'partial' : 'success'));
    setAmount(String(l?.value ?? 0));
    setCount(l?.result === 'slip' ? l.value ?? 1 : 1);
    setNote(l?.note ?? '');
    setMood(l?.mood);
  };

  const yesterday = addDays(TODAY, -1);
  const dates = [TODAY, yesterday].filter((d) => d >= h.startDate);
  if (!dates.includes(date)) dates.push(date);

  const isQuit = h.type === 'quit';
  const isTarget = h.type === 'target';
  const q = isQuit ? quitNumbers(state, h) : undefined;
  const amt = Math.max(0, parseInt(amount, 10) || 0);

  const save = () => {
    if (isTarget) {
      actions.saveLog({ habitId: h.id, date, value: amt, result: amt >= h.goal ? 'success' : 'partial', note: note || undefined, mood, source: 'manual' });
    } else {
      actions.saveLog({ habitId: h.id, date, result: pick, value: pick === 'slip' ? count : isQuit ? 0 : h.goal, note: note || undefined, mood, source: 'manual' });
    }
    nav.closeSheet();
  };

  const options: { r: Result; label: string; bg: string }[] = isQuit
    ? [{ r: 'success', label: h.cleanLabel ?? 'Kept to it', bg: C.green }, { r: 'slip', label: `I had ${h.slipNoun === 'time' ? 'some' : 'a ' + (h.slipNoun ?? 'slip')}`, bg: C.slip }]
    : [{ r: 'success', label: 'Done', bg: C.green }, { r: 'skipped', label: 'Rest day', bg: C.ink2 }];

  // Clean days stay the same after a slip: show the number the person keeps.
  const keptClean = q ? q.clean - (existing?.result === 'success' ? 1 : 0) : 0;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <Pressable accessibilityLabel="Close" onPress={nav.closeSheet} style={{ flex: 1, backgroundColor: 'rgba(24,32,28,0.4)' }} />
      <View style={{ backgroundColor: C.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, maxHeight: '88%' }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 16, gap: 16 }} keyboardShouldPersistTaps="handled">
          <Row style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Mu>{h.name} · {fmtLong(date)}</Mu>
              <H2 style={{ fontSize: 22 }}>{date === TODAY ? 'How did today go?' : 'How did that day go?'}</H2>
            </View>
            <BackButton icon="close" label="Close" onPress={nav.closeSheet} />
          </Row>

          {dates.length > 1 ? (
            <Row gap={8}>
              {dates.map((d) => (
                <Pressable key={d} accessibilityRole="button" accessibilityState={{ selected: d === date }} onPress={() => switchDate(d)}
                  style={{ paddingHorizontal: 14, minHeight: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: d === date ? C.ink : C.surface }}>
                  <Text style={{ fontFamily: F.semi, fontSize: 13, color: d === date ? '#FFFFFF' : C.ink }}>{d === TODAY ? 'Today' : d === yesterday ? 'Yesterday' : fmtLong(d)}</Text>
                </Pressable>
              ))}
            </Row>
          ) : null}

          {isTarget ? (
            <View style={{ backgroundColor: C.surface, borderRadius: 18, padding: 16, gap: 12 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <T style={{ fontFamily: F.semi }}>{h.unit[0].toUpperCase() + h.unit.slice(1)}</T>
                <TextInput accessibilityLabel={`${h.unit} done`} value={amount} onChangeText={setAmount} keyboardType="number-pad" selectTextOnFocus
                  style={[ks.input, { width: 110, textAlign: 'center', fontFamily: F.displayBold, fontSize: 22 }]} />
              </Row>
              <Row gap={8}>
                {[10, 25, 50].map((k) => (
                  <Pressable key={k} accessibilityRole="button" onPress={() => setAmount(String(amt + k))} style={{ flex: 1, minHeight: 44, borderRadius: 12, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontFamily: F.semi, color: C.green }}>+{k}</Text>
                  </Pressable>
                ))}
              </Row>
              <Mu>{amt >= h.goal ? `Goal reached: ${h.goal} ${h.unit}.` : `${amt} of ${h.goal} logs as partial, never a failure.`}</Mu>
            </View>
          ) : (
            <Row gap={10}>
              {options.map((o) => (
                <Pressable key={o.r} accessibilityRole="button" accessibilityState={{ selected: pick === o.r }} onPress={() => setPick(o.r)}
                  style={{ flex: 1, minHeight: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, backgroundColor: pick === o.r ? o.bg : C.surface, borderWidth: 1.5, borderColor: pick === o.r ? o.bg : C.line }}>
                  <Text style={{ fontFamily: F.semi, fontSize: 15, color: pick === o.r ? '#FFFFFF' : C.ink, textAlign: 'center' }}>{o.label}</Text>
                </Pressable>
              ))}
            </Row>
          )}

          {pick === 'slip' && isQuit ? (
            <View style={{ gap: 10 }}>
              <Row style={{ backgroundColor: C.surface, borderRadius: 18, padding: 14, justifyContent: 'space-between' }}>
                <T style={{ fontFamily: F.semi }}>How many?</T>
                <Row>
                  <Pressable accessibilityRole="button" accessibilityLabel="One fewer" onPress={() => setCount(Math.max(1, count - 1))} style={stepper}><Icon name="minus" /></Pressable>
                  <Text style={{ fontFamily: F.displayBold, fontSize: 22, minWidth: 28, textAlign: 'center', color: C.ink }}>{count}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel="One more" onPress={() => setCount(count + 1)} style={stepper}><Icon name="plus" /></Pressable>
                </Row>
              </Row>
              <T style={{ fontSize: 14, lineHeight: 20 }}>Thanks for logging it honestly. Your {keptClean} clean days stay, and tomorrow starts a new run. Your why: “{state.why}”</T>
            </View>
          ) : null}
          {pick === 'skipped' ? <Mu>A rest day doesn't count as done, and it doesn't break your streak.</Mu> : null}

          <View>
            <Text style={ks.label}>Note <Text style={{ fontFamily: F.body, color: C.muted }}>(optional)</Text></Text>
            <TextInput value={note} onChangeText={setNote} placeholder="What was going on?" placeholderTextColor={C.muted} style={ks.input} accessibilityLabel="Note" />
          </View>
          <View style={{ gap: 6 }}>
            <Text style={ks.label}>Mood <Text style={{ fontFamily: F.body, color: C.muted }}>(optional)</Text></Text>
            <Row gap={8}>
              {(['Drained', 'OK', 'Strong'] as Mood[]).map((m) => (
                <Pressable key={m} accessibilityRole="button" accessibilityState={{ selected: mood === m }} onPress={() => setMood(mood === m ? undefined : m)}
                  style={{ flex: 1, minHeight: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: mood === m ? C.green : C.surface }}>
                  <Text style={{ fontFamily: F.semi, fontSize: 14, color: mood === m ? '#FFFFFF' : C.ink }}>{m}</Text>
                </Pressable>
              ))}
            </Row>
          </View>

          <Primary label="Save" onPress={save} />
          {existing ? <TextButton label="Clear this day" textStyle={{ color: C.muted }} style={{ alignSelf: 'center' }} onPress={() => { actions.clearLog(h.id, date); nav.closeSheet(); }} /> : null}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const stepper = { width: 44, height: 44, borderRadius: 12, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' } as const;
