import type { Itinerary, Stop } from '../types';
import { addStop, removeStop, uid } from './itinerary';
import script from '../mocks/chatbot.json';

const F = script.flows;
const has = (it: Itinerary, di: number, title: string) => (it.days[di] ?? []).some((s) => s.title.toLowerCase() === title.toLowerCase());

/** Ajoute la fontaine de Trevi au jour 1 (null si elle y est déjà ou si le voyage n'a pas de jour 1). */
export function addTrevi(it: Itinerary): Itinerary | null {
  if (!it.days[0] || has(it, 0, F.add.stop.title)) return null;
  const stop: Stop = { id: uid('vibi'), ...F.add.stop };
  return addStop(it, 0, stop);
}

/** Retire le Forum romain du jour 1 (null s'il n'y est plus). */
export function removeForum(it: Itinerary): Itinerary | null {
  const s = (it.days[0] ?? []).find((x) => x.title.toLowerCase() === F.remove.stopTitle.toLowerCase());
  return s ? removeStop(it, 0, s.id) : null;
}

/** Jour (index) et activité que l'assistant propose de remplacer : la première du jour 2 (ou du jour 1 s'il n'y en a qu'un). */
export function replaceTarget(it: Itinerary): { day: number; stop: Stop } | null {
  const day = it.days.length > 1 ? 1 : 0;
  const stop = it.days[day]?.[0];
  return stop ? { day, stop } : null;
}

/** Remplace une activité par une alternative en conservant l'horaire. */
export function replaceWith(it: Itinerary, day: number, id: string, alt: { title: string; sub: string }): Itinerary | null {
  if (!it.days[day]?.some((s) => s.id === id)) return null;
  return { ...it, days: it.days.map((d, i) => (i === day ? d.map((s) => (s.id === id ? { ...s, title: alt.title, sub: alt.sub, tag: undefined } : s)) : d)) };
}
