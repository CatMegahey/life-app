import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';

const Ctx = createContext<(msg: string) => void>(() => {});

/** For the few things this prototype doesn't build yet. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();
  const show = useCallback((m: string) => {
    setMsg(m);
    if (timer.current) clearTimeout(timer.current);
    Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver: true }).start();
    timer.current = setTimeout(() => Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => setMsg(null)), 2400);
  }, [opacity]);
  return (
    <Ctx.Provider value={show}>
      <View style={{ flex: 1 }}>
        {children}
        {msg ? (
          <Animated.View pointerEvents="none" accessibilityLiveRegion="polite"
            style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 90, opacity, backgroundColor: C.dark, borderRadius: 14, padding: 14 }}>
            <Text style={{ color: '#FFFFFF', fontFamily: F.medium, fontSize: 14, textAlign: 'center' }}>{msg}</Text>
          </Animated.View>
        ) : null}
      </View>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
