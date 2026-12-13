import React from 'react';
import { Pressable, ScrollView, StyleProp, StyleSheet, Text, TextProps, TextStyle, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, shadow } from '../theme';
import { Icon } from './Icon';
import { useNav } from '../nav';

type TP = TextProps & { style?: StyleProp<TextStyle>; children?: React.ReactNode };

export const T = ({ style, ...p }: TP) => <Text {...p} style={[s.body, style]} />;
export const H1 = ({ style, ...p }: TP) => <Text accessibilityRole="header" {...p} style={[s.h1, style]} />;
export const H2 = ({ style, ...p }: TP) => <Text accessibilityRole="header" {...p} style={[s.h2, style]} />;
export const Mu = ({ style, ...p }: TP) => <Text {...p} style={[s.mu, style]} />;
export const Eyebrow = ({ style, ...p }: TP) => <Text {...p} style={[s.eb, style]} />;
export const Big = ({ style, ...p }: TP) => <Text {...p} style={[s.big, style]} />;

export function Card({ style, children }: { style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Row({ style, children, gap = 12 }: { style?: StyleProp<ViewStyle>; children: React.ReactNode; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

type BtnProps = { label: string; onPress?: () => void; style?: StyleProp<ViewStyle>; disabled?: boolean; textStyle?: StyleProp<TextStyle>; accessibilityLabel?: string };

export function Primary({ label, onPress, style, disabled, textStyle }: BtnProps) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.pri, disabled && { opacity: 0.4 }, pressed && { opacity: 0.85 }, style]}>
      <Text style={[s.priText, textStyle]}>{label}</Text>
    </Pressable>
  );
}

export function Secondary({ label, onPress, style, disabled, textStyle }: BtnProps) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.sec, disabled && { opacity: 0.4 }, pressed && { backgroundColor: C.bg }, style]}>
      <Text style={[s.secText, textStyle]}>{label}</Text>
    </Pressable>
  );
}

export function TextButton({ label, onPress, style, textStyle, accessibilityLabel }: BtnProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} hitSlop={8} style={({ pressed }) => [{ paddingVertical: 6, opacity: pressed ? 0.6 : 1 }, style]}>
      <Text style={[{ fontFamily: F.semi, fontSize: 14, color: C.green }, textStyle]}>{label}</Text>
    </Pressable>
  );
}

export function BackButton({ onPress, label = 'Back', icon = 'back', bg = C.surface }: { onPress?: () => void; label?: string; icon?: 'back' | 'close' | 'down'; bg?: string }) {
  const nav = useNav();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress ?? nav.pop} hitSlop={6}
      style={({ pressed }) => [s.back, { backgroundColor: bg }, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size={22} stroke={2.2} />
    </Pressable>
  );
}

/** A stack screen: back button, optional overline and title, scrolling body, optional footer. */
export function Screen({ title, over, children, footer, onBack, scroll = true, right, bg = C.bg, pad = 20 }: {
  title?: string; over?: string; children: React.ReactNode; footer?: React.ReactNode; onBack?: () => void; scroll?: boolean; right?: React.ReactNode; bg?: string; pad?: number;
}) {
  const insets = useSafeAreaInsets();
  const header = (
    <Row style={{ paddingHorizontal: pad, paddingTop: 12, paddingBottom: 8 }}>
      <BackButton onPress={onBack} />
      <View style={{ flex: 1 }}>
        {over ? <Mu>{over}</Mu> : null}
        {title ? <H2>{title}</H2> : null}
      </View>
      {right}
    </Row>
  );
  return (
    <View style={{ flex: 1, backgroundColor: bg, paddingTop: insets.top }}>
      {header}
      {scroll ? (
        <ScrollView contentContainerStyle={{ padding: pad, paddingTop: 8, gap: 16, paddingBottom: footer ? 16 : insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : <View style={{ flex: 1 }}>{children}</View>}
      {footer ? <View style={{ paddingHorizontal: pad, paddingTop: 8, paddingBottom: insets.bottom + 12, gap: 8 }}>{footer}</View> : null}
    </View>
  );
}

/** A tab root: big title, scrolling body. The tab bar is drawn by the app shell. */
export function TabScreen({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 24, gap: 16 }}>
      {children}
    </ScrollView>
  );
}

export function Avatar({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Profile and settings" onPress={onPress}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#FFFFFF', fontFamily: F.bold, fontSize: 16 }}>C</Text>
    </Pressable>
  );
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: value }} accessibilityLabel={label} onPress={() => onChange(!value)} hitSlop={8}
      style={{ width: 52, height: 32, borderRadius: 16, backgroundColor: value ? C.green : C.lineStrong, padding: 3, alignItems: value ? 'flex-end' : 'flex-start' }}>
      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFFFFF' }} />
    </Pressable>
  );
}

export function DayPicker({ days, onToggle }: { days: number[]; onToggle: (i: number) => void }) {
  const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return (
    <Row gap={6}>
      {names.map((n, i) => (
        <Pressable key={n} accessibilityRole="button" accessibilityLabel={n} accessibilityState={{ selected: !!days[i] }} onPress={() => onToggle(i)}
          style={{ flex: 1, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: days[i] ? C.green : C.surface, borderWidth: 1.5, borderColor: days[i] ? C.green : C.line }}>
          <Text style={{ fontFamily: F.semi, color: days[i] ? '#FFFFFF' : C.ink }}>{n[0]}</Text>
        </Pressable>
      ))}
    </Row>
  );
}

export function Bar({ pct, color = C.green, track = C.line, h = 8 }: { pct: number; color?: string; track?: string; h?: number }) {
  return (
    <View style={{ height: h, backgroundColor: track, borderRadius: h / 2, overflow: 'hidden' }}>
      <View style={{ height: '100%', width: `${Math.max(0, Math.min(100, pct))}%`, backgroundColor: color, borderRadius: h / 2 }} />
    </View>
  );
}

export function Pill({ label, bg, ink }: { label: string; bg: string; ink: string }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: 8, paddingVertical: 3, paddingHorizontal: 10 }}>
      <Text style={{ color: ink, fontFamily: F.bold, fontSize: 13 }}>{label}</Text>
    </View>
  );
}

export function Stat({ big, label, style, dark }: { big: string; label: string; style?: StyleProp<ViewStyle>; dark?: boolean }) {
  return (
    <View style={[s.card, { flex: 1, padding: 14, gap: 2 }, dark && { backgroundColor: C.green }, style]}>
      <Text style={[s.big, { fontSize: 24 }, dark && { color: '#FFFFFF' }]} numberOfLines={1} adjustsFontSizeToFit>{big}</Text>
      <Text style={[s.mu, dark && { color: C.greenInk2 }]}>{label}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  body: { fontFamily: F.body, fontSize: 15, color: C.ink, lineHeight: 21 },
  h1: { fontFamily: F.display, fontSize: 30, color: C.ink, letterSpacing: -0.5 },
  h2: { fontFamily: F.display, fontSize: 19, color: C.ink },
  mu: { fontFamily: F.body, fontSize: 13, color: C.muted, lineHeight: 18 },
  eb: { fontFamily: F.bold, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: C.eyebrow },
  big: { fontFamily: F.displayBold, fontSize: 28, color: C.ink },
  card: { backgroundColor: C.surface, borderRadius: 20, padding: 16, ...shadow },
  pri: { minHeight: 52, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  priText: { color: '#FFFFFF', fontFamily: F.bold, fontSize: 16 },
  sec: { minHeight: 48, borderRadius: 14, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16 },
  secText: { color: C.green, fontFamily: F.semi, fontSize: 15 },
  back: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: 48, borderRadius: 12, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 14, fontFamily: F.medium, fontSize: 16, color: C.ink },
  label: { fontFamily: F.semi, fontSize: 14, color: C.ink, marginBottom: 6 },
});
