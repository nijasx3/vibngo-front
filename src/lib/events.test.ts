import { describe, expect, it } from 'vitest';
import { buildVibiItinerary } from './itinerary';
import { eventDate, filterEvents, fmtHour, participantsLabel } from './events';
import type { EventItem } from '../types';
import { iso, today } from './dates';

const ev = (id: string, dayOffset: number, city = 'Rome', seats?: number): EventItem => ({ id, title: id, dayOffset, city, hour: '9 h', seats });

describe('événements', () => {
  it('formate les heures', () => { expect(fmtHour('17:30')).toBe('17 h 30'); expect(fmtHour('09:00')).toBe('9 h'); });
  it('libellés du nombre de participants', () => { expect(participantsLabel(0)).toBe('Indifférent'); expect(participantsLabel(1)).toBe('1 personne'); expect(participantsLabel(3)).toBe('3 personnes'); expect(participantsLabel(5)).toBe('5 personnes ou plus'); });
  it('filtre par places nécessaires : écarte les événements trop petits, garde ceux sans info de places', () => {
    const l = [ev('a', 1, 'Rome', 4), ev('b', 2), ev('c', 3, 'Rome', 10)];
    expect(filterEvents(l, { n: 5, mine: false }, null).map((e) => e.id)).toEqual(['b', 'c']);
    expect(filterEvents(l, { n: 4, mine: false }, null).map((e) => e.id)).toEqual(['a', 'b', 'c']);
  });
  it('« mon voyage » : même ville et dates du voyage ; vide sans voyage', () => {
    const trip = buildVibiItinerary(iso(today()));
    const l = [ev('in', 2), ev('late', 40), ev('paris', 2, 'Paris')];
    expect(filterEvents(l, { n: 0, mine: true }, trip).map((e) => e.id)).toEqual(['in']);
    expect(filterEvents(l, { n: 0, mine: true }, null)).toEqual([]);
  });
  it('trie par date et respecte la date fixe', () => {
    const fixed: EventItem = { ...ev('own', 0), date: '2030-01-05' };
    expect(eventDate(fixed).getFullYear()).toBe(2030);
    expect(filterEvents([fixed, ev('x', 1)], { n: 0, mine: false }, null).map((e) => e.id)).toEqual(['x', 'own']);
  });
});
