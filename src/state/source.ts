import { useStore } from './store';
import { tripTemplate } from '../api/mockApi';
import { upcomingTrips } from '../lib/upcoming';
import type { Stop } from '../types';

/** Quel programme édite-t-on ? « trip » (voyage enregistré), « proposal » (proposition Vibi), « draft » (création sans Vibi), « upcoming:<id> » (voyage à venir d'exemple). */
export type Src = string;

export interface SrcInfo {
  days: Stop[][];
  startDate: string;
  endDate: string;
  destination: string;
  /** Applique une transformation des jours ; renvoie false (et affiche `err`) si elle échoue. */
  apply: (fn: (x: { days: Stop[][] }) => { days: Stop[][] } | null, err?: string) => boolean;
  back: string;
}

export function useSource(src: Src): SrcInfo | null {
  const s = useStore();
  const showToast = s.showToast;
  if (src === 'trip') {
    const it = s.user?.current_itinerary;
    if (!it) return null;
    return {
      days: it.days, startDate: it.startDate, endDate: it.endDate, destination: it.destination, back: '/trip',
      apply: (fn, err) => { const n = fn({ days: it.days }); if (!n) { if (err) showToast(err); return false; } s.updateItinerary((x) => ({ ...x, days: n.days })); return true; },
    };
  }
  if (src === 'proposal') {
    const it = s.proposal;
    if (!it) return null;
    return {
      days: it.days, startDate: it.startDate, endDate: it.endDate, destination: it.destination, back: '/proposal',
      apply: (fn, err) => { const n = fn({ days: it.days }); if (!n) { if (err) showToast(err); return false; } s.setProposal({ ...it, days: n.days }); return true; },
    };
  }
  if (src === 'draft') {
    const d = s.draft;
    return {
      days: d.days, startDate: d.startDate, endDate: d.endDate, destination: d.destination, back: '/manual/program',
      apply: (fn, err) => { const n = fn({ days: d.days }); if (!n) { if (err) showToast(err); return false; } s.setDraft({ days: n.days }); return true; },
    };
  }
  if (src.startsWith('upcoming:')) {
    const id = src.slice(9);
    const it = s.user?.current_itinerary;
    const trip = it ? upcomingTrips(it.startDate).find((u) => u.id === id && u.detail) : undefined;
    if (!trip) return null;
    const base: Stop[][] = [tripTemplate.tokyo.program.map(([time, title, sub], i) => ({ id: `up-${id}-${i}`, time, title, sub }))];
    const days = s.upcoming[id] ?? base;
    return {
      days, startDate: trip.start, endDate: trip.end, destination: trip.title, back: `/upcoming/${id}`,
      apply: (fn, err) => { const n = fn({ days }); if (!n) { if (err) showToast(err); return false; } s.setUpcoming(id, n.days); return true; },
    };
  }
  return null;
}
