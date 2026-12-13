import React from 'react';
import { Text, View } from 'react-native';
import { C, F } from '../theme';

/** Simple column chart. Oldest bar on the left. */
export function Bars({ data, max, height = 110, goal, a11y }: {
  data: { label: string; value: number; light?: boolean; valueLabel?: string }[]; max?: number; height?: number; goal?: number; a11y: string;
}) {
  const top = Math.max(max ?? 0, ...data.map((d) => d.value), goal ?? 0) || 1;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={a11y}>
      <View style={{ height, flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
        {goal ? <View style={{ position: 'absolute', left: 0, right: 0, bottom: (goal / top) * height, borderTopWidth: 1, borderStyle: 'dashed', borderColor: C.dashed }} /> : null}
        {data.map((d, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height }}>
            {d.valueLabel ? <Text style={{ fontFamily: F.semi, fontSize: 11, color: C.muted, marginBottom: 3 }}>{d.valueLabel}</Text> : null}
            <View style={{ width: '100%', height: Math.max(3, (d.value / top) * (height - 18)), borderRadius: 6, backgroundColor: d.light ? C.greenMid : C.green }} />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
        {data.map((d, i) => <Text key={i} style={{ flex: 1, textAlign: 'center', fontFamily: F.medium, fontSize: 11, color: C.muted }} numberOfLines={1}>{d.label}</Text>)}
      </View>
    </View>
  );
}
