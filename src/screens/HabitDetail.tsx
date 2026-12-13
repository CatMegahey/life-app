import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { Card, Eyebrow, H2, Mu, Row, Screen, Secondary, Stat, T } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { dayStreak, fmtEuro, fmtInt, fmtK, logOn, mostMissedWeekday, nextMilestone, quitNumbers, rate30, successDays, targetNumbers, timelineFor, TODAY } from '../engine';
import { addDays, daysInMonth, fmtDayMonth, monthName, monthStart, weekday } from '../dates';

const TYPE_LABEL = { quit: 'Quit habit', build: 'Build habit', target: 'Target', training: 'Build habit' };

export default function HabitDetail({ id }: { id: string }) {
  const { state } = useStore();
  const nav = useNav();
  const h = state.habits.find((x) => x.id === id);
  const [month, setMonth] = useState(monthStart(TODAY));
  if (!h) return null;

  const isQuit = h.type === 'quit';
  const q = isQuit ? quitNumbers(state, h) : undefined;
  const t = h.type === 'target' ? targetNumbers(state, h) : undefined;
  const streak = dayStreak(state, h);
  const timeline = timelineFor(h);
  const next = nextMilestone(state, h);
  const reached = isQuit ? q!.clean : successDays(state, h);
  const over = `${h.kind === 'challenge' ? `Challenge · ${h.lengthDays} days` : TYPE_LABEL[h.type]} · ${h.startDate > TODAY ? 'starts tomorrow' : 'since ' + fmtDayMonth(h.startDate)}`;

  // Calendar
  const first = month;
  const lead = weekday(first);
  const n = daysInMonth(first);
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: n }, (_, i) => addDays(first, i))];
  const monthSlips = cells.filter((d): d is string => !!d && logOn(state, h.id, d)?.result === 'slip');
  const canPrev = month > monthStart(h.startDate);
  const canNext = month < monthStart(TODAY);
  const shiftMonth = (k: number) => {
    const d = new Date(Date.parse(month + 'T00:00:00Z'));
    d.setUTCMonth(d.getUTCMonth() + k);
    setMonth(d.toISOString().slice(0, 10));
  };

  return (
    <Screen over={over} title={h.name}>
      <View style={{ backgroundColor: C.green, borderRadius: 22, padding: 18, flexDirection: 'row', gap: 12 }}>
        {t ? (
          <>
            <HeroStat big={`${fmtInt(t.today)}/${fmtInt(h.goal)}`} label="today" />
            <HeroStat big={fmtInt(t.total)} label={`${h.unit} so far`} />
          </>
        ) : (
          <>
            <HeroStat big={String(streak)} label="days in a row" />
            <HeroStat big={String(isQuit ? q!.clean : successDays(state, h))} label={isQuit ? 'clean days since you started' : 'days done since you started'} />
          </>
        )}
      </View>

      {q && (h.baseline.perWeek || h.baseline.valuePerDay) ? (
        <Row gap={10}>
          <Stat big={fmtEuro(q.money)} label="kept" />
          {h.baseline.perWeek ? <Stat big={fmtInt(q.avoided)} label={`${h.unit} skipped`} /> : null}
          {h.baseline.kcalPerUnit ? <Stat big={fmtK(q.kcal)} label="kcal not drunk" /> : null}
        </Row>
      ) : null}

      {t ? (
        <Card style={{ gap: 6 }}>
          <H2>At this pace</H2>
          <T><Text style={{ fontFamily: F.bold }}>{fmtInt(t.projection)} {h.unit}</Text> by day {t.len}{t.partials ? `, with ${t.partials} partial day${t.partials === 1 ? '' : 's'} counted, not failed` : ''}.</T>
          {h.baseline.maxSet ? <Mu>You started with a best set of {h.baseline.maxSet}. Re-test it in week 4.</Mu> : null}
        </Card>
      ) : null}

      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>{monthName(month)}</H2>
          <Row gap={4}>
            <Pressable accessibilityRole="button" accessibilityLabel="Previous month" disabled={!canPrev} onPress={() => shiftMonth(-1)} style={{ padding: 8, opacity: canPrev ? 1 : 0.25 }}><Icon name="back" size={18} /></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Next month" disabled={!canNext} onPress={() => shiftMonth(1)} style={{ padding: 8, opacity: canNext ? 1 : 0.25 }}><Icon name="chevron" size={18} /></Pressable>
          </Row>
        </Row>
        <View style={{ flexDirection: 'row' }}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <Text key={i} style={{ flex: 1, textAlign: 'center', fontFamily: F.bold, fontSize: 12, color: C.muted }}>{d}</Text>)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 }}>
          {cells.map((d, i) => {
            if (!d) return <View key={'x' + i} style={{ width: `${100 / 7}%` }} />;
            const l = logOn(state, h.id, d);
            const active = d >= h.startDate && d <= TODAY;
            const due = !!h.schedule[weekday(d)];
            const bg = l?.result === 'success' ? C.green : l?.result === 'partial' ? C.greenMid : l?.result === 'slip' ? C.slipSoft : l?.result === 'skipped' ? C.rest : active && due && d < TODAY ? C.rest : 'transparent';
            const ink = l?.result === 'success' ? '#FFFFFF' : l?.result === 'slip' ? C.slip : active ? C.ink : C.lineStrong;
            const status = l ? { success: isQuit ? (h.cleanLabel ?? 'clean') : 'done', partial: 'partial', slip: 'slip', skipped: 'rest day' }[l.result] : d > TODAY ? 'coming up' : active ? 'not logged' : 'before you started';
            return (
              <View key={d} style={{ width: `${100 / 7}%`, alignItems: 'center' }}>
                <Pressable accessibilityRole="button" accessibilityLabel={`${fmtDayMonth(d)}: ${status}`} disabled={!active}
                  onPress={() => nav.openSheet({ name: 'log', params: { habitId: h.id, date: d } })}
                  style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: d === TODAY ? 2 : 0, borderColor: C.green }}>
                  <Text style={{ fontFamily: F.semi, fontSize: 13, color: ink }}>{Number(d.slice(8))}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
        {monthSlips.length && q ? (
          <Mu>The slip{monthSlips.length > 1 ? 's' : ''} on {monthSlips.map(fmtDayMonth).join(', ')} {monthSlips.length > 1 ? 'are' : 'is'} kept in your log. {monthSlips.length > 1 ? "They didn't" : "It didn't"} reset your {q.clean} days.</Mu>
        ) : h.type === 'build' && mostMissedWeekday(state, h) ? (
          <Mu>{rate30(state, h).pct}% of the last 30 days. Most misses on {mostMissedWeekday(state, h)}.</Mu>
        ) : <Mu>Tap a day to log it or change it.</Mu>}
      </Card>

      {timeline.length ? (
        <Card style={{ gap: 12 }}>
          <H2>{isQuit ? 'What changes, and when' : 'Along the way'}</H2>
          {timeline.slice(0, 5).map((m) => {
            const done = reached >= m.day;
            const isNext = next?.day === m.day;
            return (
              <Row key={m.day} style={{ alignItems: 'flex-start' }}>
                <View style={{ width: 14, height: 14, borderRadius: 7, marginTop: 3, backgroundColor: done ? C.green : isNext ? C.amber : C.line }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.bold, fontSize: 13, color: done ? C.green : C.ink }}>{m.label}{isNext ? ` · in ${next!.inDays} day${next!.inDays === 1 ? '' : 's'}` : ''}</Text>
                  <T style={{ fontSize: 14, color: done || isNext ? C.ink : C.muted }}>{m.text}</T>
                </View>
              </Row>
            );
          })}
          <Mu>{isQuit ? 'Counted in clean days, so a slip pauses the timeline instead of restarting it. ' : ''}General effects, with sources. Not medical advice.</Mu>
        </Card>
      ) : null}

      <View style={{ backgroundColor: C.cream, borderRadius: 20, padding: 16, gap: 6 }}>
        <Eyebrow>Your why</Eyebrow>
        <T style={{ fontFamily: F.semi, fontSize: 16 }}>“{state.why}”</T>
      </View>

      {h.startDate <= TODAY ? <Secondary label={isQuit ? 'Log today or a slip' : 'Log today'} onPress={() => nav.openSheet({ name: 'log', params: { habitId: h.id } })} /> : null}
    </Screen>
  );
}

function HeroStat({ big, label }: { big: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ fontFamily: F.displayBold, fontSize: 34, color: '#FFFFFF' }} numberOfLines={1} adjustsFontSizeToFit>{big}</Text>
      <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.greenInk2 }}>{label}</Text>
    </View>
  );
}
