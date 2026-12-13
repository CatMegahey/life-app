import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';

export type Tab = 'today' | 'train' | 'discover' | 'progress';

export type Route =
  | { name: 'welcome' } | { name: 'pickHabits' } | { name: 'trainingSetup'; params?: { editing?: boolean } } | { name: 'why'; params?: { editing?: boolean } }
  | { name: 'habit'; params: { id: string } }
  | { name: 'training' }
  | { name: 'workout' }
  | { name: 'workoutDone'; params?: { id?: string } }
  | { name: 'workoutDetail'; params: { id: string } }
  | { name: 'week' }
  | { name: 'exercises' }
  | { name: 'exercise'; params: { id: string } }
  | { name: 'template'; params: { id: string } }
  | { name: 'create' }
  | { name: 'settings' };

export type Sheet = { name: 'log'; params: { habitId: string; date?: string } };

interface Nav {
  tab: Tab;
  stack: Route[];
  sheet?: Sheet;
  setTab: (t: Tab) => void;
  push: (r: Route) => void;
  pop: () => void;
  replace: (r: Route) => void;
  /** clear the stack and land on a tab */
  home: (t?: Tab) => void;
  resetTo: (stack: Route[]) => void;
  openSheet: (s: Sheet) => void;
  closeSheet: () => void;
}

const Ctx = createContext<Nav | null>(null);

export function NavProvider({ children, initialStack }: { children: React.ReactNode; initialStack: Route[] }) {
  const [tab, setTabState] = useState<Tab>('today');
  const [stack, setStack] = useState<Route[]>(initialStack);
  const [sheet, setSheet] = useState<Sheet | undefined>();

  const nav = useMemo<Nav>(() => ({
    tab, stack, sheet,
    setTab: (t) => { setTabState(t); setStack([]); },
    push: (r) => setStack((s) => [...s, r]),
    pop: () => setStack((s) => s.slice(0, -1)),
    replace: (r) => setStack((s) => [...s.slice(0, -1), r]),
    home: (t) => { setStack([]); if (t) setTabState(t); },
    resetTo: (s) => setStack(s),
    openSheet: (s) => setSheet(s),
    closeSheet: () => setSheet(undefined),
  }), [tab, stack, sheet]);

  const onBack = useCallback(() => {
    if (sheet) { setSheet(undefined); return true; }
    if (stack.length > 0 && !(stack.length === 1 && stack[0].name === 'welcome')) { setStack((s) => s.slice(0, -1)); return true; }
    if (tab !== 'today') { setTabState('today'); return true; }
    return false;
  }, [sheet, stack, tab]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [onBack]);

  return <Ctx.Provider value={nav}>{children}</Ctx.Provider>;
}

export function useNav() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useNav outside NavProvider');
  return v;
}
