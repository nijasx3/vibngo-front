import { useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Platform, View } from 'react-native';
import { GripVertical } from '../ui/icons';
import { COLORS } from '../ui/tw';

export const ROW_H = 64;

/**
 * Liste réordonnable par glisser-déposer : on maintient la poignée de droite, puis on déplace la ligne.
 * `onMove(from, to)` est appelé au relâchement. Lignes de hauteur fixe (ROW_H).
 */
export default function DragList<T extends { id: string }>({ items, render, onMove }: { items: T[]; render: (item: T, index: number) => ReactNode; onMove: (from: number, to: number) => void }) {
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);
  const dy = useRef(new Animated.Value(0)).current;
  const cur = useRef<{ from: number; to: number } | null>(null);
  const len = useRef(items.length);
  len.current = items.length;
  const move = useRef(onMove);
  move.current = onMove;

  const pan = (index: number) => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { cur.current = { from: index, to: index }; setDrag(cur.current); dy.setValue(0); },
    onPanResponderMove: (_, g) => {
      dy.setValue(g.dy);
      const to = Math.max(0, Math.min(len.current - 1, Math.round(index + g.dy / ROW_H)));
      if (cur.current && cur.current.to !== to) { cur.current = { from: index, to }; setDrag(cur.current); }
    },
    onPanResponderRelease: () => finish(),
    onPanResponderTerminate: () => finish(),
  });
  const finish = () => {
    const c = cur.current;
    cur.current = null;
    setDrag(null);
    dy.setValue(0);
    if (c && c.from !== c.to) move.current(c.from, c.to);
  };
  // les PanResponders sont recréés à chaque rendu, ce qui est sans effet tant qu'un geste n'est pas en cours
  return (
    <View testID="drag-list">
      {items.map((item, i) => {
        let shift = 0;
        if (drag) {
          if (i !== drag.from) {
            if (drag.from < drag.to && i > drag.from && i <= drag.to) shift = -ROW_H;
            if (drag.from > drag.to && i < drag.from && i >= drag.to) shift = ROW_H;
          }
        }
        const dragging = drag?.from === i;
        const handlers = pan(i).panHandlers;
        return (
          <Animated.View key={item.id} testID="mod-stop" style={[{ height: ROW_H, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: COLORS.trait, backgroundColor: dragging ? COLORS.sable : COLORS.fond }, dragging ? { zIndex: 10, transform: [{ translateY: dy }], boxShadow: '0 4px 12px rgba(90,46,31,.18)' } as never : { transform: [{ translateY: shift }] }]}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minWidth: 0 }}>{render(item, i)}</View>
            <View testID="drag-handle" accessibilityLabel={`Déplacer ${i + 1}`} {...handlers} style={[{ width: 44, height: ROW_H, alignItems: 'center', justifyContent: 'center' }, Platform.OS === 'web' ? ({ touchAction: 'none', cursor: 'grab' } as never) : null]}>
              <GripVertical size={18} color={COLORS.muted} />
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}
