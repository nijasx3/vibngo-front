import type { EventItem, Itinerary } from '../types';
import { addDays, diffDays, parseISO, today } from './dates';

export interface EventFilter { n: number; mine: boolean }
export const NO_FILTER: EventFilter = { n: 0, mine: false };

/** Date d'un événement : date fixe (créé par l'utilisateur) ou décalage à partir d'aujourd'hui. */
export const eventDate = (e: EventItem, now = today()) => (e.date ? parseISO(e.date) : addDays(now, e.dayOffset));

/** « 17:30 » → « 17 h 30 », « 09:00 » → « 9 h ». */
export function fmtHour(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}

/** Événements triés par date. Un événement sans nombre de places connu est supposé compatible avec tout nombre de participants. */
export function filterEvents(list: EventItem[], f: EventFilter, trip: Itinerary | null, now = today()): EventItem[] {
  return list
    .filter((e) => {
      if (f.n > 0 && e.seats !== undefined && e.seats < f.n) return false;
      if (f.mine) {
        if (!trip) return false;
        const d = eventDate(e, now);
        if (e.city !== trip.destination.split(',')[0] || diffDays(d, parseISO(trip.startDate)) < 0 || diffDays(parseISO(trip.endDate), d) < 0) return false;
      }
      return true;
    })
    .sort((a, b) => eventDate(a, now).getTime() - eventDate(b, now).getTime());
}

export const participantsLabel = (n: number) => (n === 0 ? 'Indifférent' : n >= 5 ? '5 personnes ou plus' : `${n} personne${n > 1 ? 's' : ''}`);
