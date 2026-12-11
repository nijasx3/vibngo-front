import type { Itinerary, Stop } from '../types';

/** Durées proposées dans le formulaire d'activité (minutes). */
export const DURATIONS = [30, 45, 60, 90, 120, 150, 180, 240, 300];

export function fmtDuration(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}

/** Lit une durée « 2 h », « 1 h 30 », « 45 min » dans un texte. */
export function parseDuration(text: string): number | null {
  const m = text.match(/(?:(\d+)\s*h(?:\s*(\d{1,2}))?)|(?:(\d+)\s*min)/);
  if (!m) return null;
  if (m[3]) return Number(m[3]);
  return Number(m[1]) * 60 + (m[2] ? Number(m[2]) : 0);
}

/** Durée d'une étape : champ explicite, sinon déduite du sous-titre (« Visite guidée · 2 h »). */
export const durationOf = (s: Stop): number | null => s.duration ?? parseDuration(s.sub);

const DUR_RE = /\d+\s*h(?:\s*\d{1,2})?|\d+\s*min/;
/** Réécrit la durée dans le sous-titre (ou l'ajoute à la fin). */
export function withDuration(sub: string, min: number): string {
  const label = fmtDuration(min);
  if (DUR_RE.test(sub)) return sub.replace(DUR_RE, label);
  return sub ? `${sub} · ${label}` : label;
}

export interface StopPatch { day?: number; time?: string; duration?: number; note?: string }

/** Modifie une étape (jour, heure, durée, note) ; un changement de jour la déplace. Renvoie null si l'étape n'existe pas. */
export function editStop(it: Pick<Itinerary, 'days'>, di: number, id: string, patch: StopPatch): Pick<Itinerary, 'days'> | null {
  const cur = it.days[di]?.find((s) => s.id === id);
  if (!cur) return null;
  const to = patch.day ?? di;
  if (to < 0 || to >= it.days.length) return null;
  const next: Stop = {
    ...cur,
    time: patch.time ?? cur.time,
    duration: patch.duration ?? cur.duration,
    note: patch.note !== undefined ? (patch.note.trim() || undefined) : cur.note,
  };
  if (patch.duration !== undefined) next.sub = withDuration(cur.sub, patch.duration);
  const byTime = (a: Stop, b: Stop) => a.time.localeCompare(b.time);
  return {
    days: it.days.map((d, i) => {
      if (i === di && i === to) return d.map((s) => (s.id === id ? next : s)).sort(byTime);
      if (i === di) return d.filter((s) => s.id !== id);
      if (i === to) return [...d, next].sort(byTime);
      return d;
    }),
  };
}

/** Déplace une étape à une position donnée de sa journée (glisser-déposer), en conservant les horaires de chaque emplacement. */
export function reorderStops<T extends { time: string }>(stops: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= stops.length || to >= stops.length) return stops;
  const times = stops.map((s) => s.time);
  const next = stops.slice();
  const [m] = next.splice(from, 1);
  next.splice(to, 0, m);
  return next.map((s, i) => ({ ...s, time: times[i] }));
}
