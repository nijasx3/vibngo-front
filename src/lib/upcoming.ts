import { addDays, iso, parseISO } from './dates';
import { tripTemplate } from '../api/mockApi';

export interface UpcomingTrip { id: string; title: string; image: string; start: string; end: string; detail: boolean }
/** Voyages « À venir » du design (Tokyo, Kyoto, Bali) : données d’exemple, affichées une fois un premier voyage enregistré. */
export function upcomingTrips(startDate: string): UpcomingTrip[] {
  return tripTemplate.upcoming.map((u) => {
    const s = addDays(parseISO(startDate), u.offset);
    return { id: u.id, title: u.title, image: u.image, start: iso(s), end: iso(addDays(s, u.nights)), detail: u.detail };
  });
}

