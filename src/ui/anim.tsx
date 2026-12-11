import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { COLORS } from './tw';

/** Trois points qui pulsent (Vibi écrit…). */
export function TypingDots() {
  const v = useRef([0, 1, 2].map(() => new Animated.Value(0.25))).current;
  useEffect(() => {
    const loops = v.map((a, i) => Animated.loop(Animated.sequence([
      Animated.delay(i * 160),
      Animated.timing(a, { toValue: 1, duration: 400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(a, { toValue: 0.25, duration: 400, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.delay(480 - i * 160),
    ])));
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [v]);
  return (
    <View role="status" aria-label="Vibi écrit" style={{ width: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 8, backgroundColor: COLORS.sable, paddingVertical: 12 }}>
      {v.map((a, i) => <Animated.View key={i} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.brun, opacity: a }} />)}
    </View>
  );
}

/** Anneau de chargement qui tourne. */
export function Spinner({ size = 28, color = COLORS.orange }: { size?: number; color?: string }) {
  const r = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.timing(r, { toValue: 1, duration: 1000, easing: Easing.linear, useNativeDriver: true }));
    l.start();
    return () => l.stop();
  }, [r]);
  const spin = r.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return <Animated.View role="progressbar" style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 3, borderColor: COLORS.trait, borderTopColor: color, transform: [{ rotate: spin }] }} />;
}
