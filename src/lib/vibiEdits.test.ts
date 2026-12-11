import { describe, expect, it } from 'vitest';
import { buildVibiItinerary } from './itinerary';
import { addTrevi, removeForum, replaceTarget, replaceWith } from './vibiEdits';

describe('modifications de l’itinéraire par Vibi', () => {
  it('ajoute la fontaine de Trevi à 21:30 en fin de journée 1, une seule fois', () => {
    const base = buildVibiItinerary('2025-07-04');
    const a = addTrevi(base)!;
    expect(a.days[0]).toHaveLength(base.days[0].length + 1);
    const last = a.days[0].at(-1)!;
    expect(last.title).toBe('Fontaine de Trevi');
    expect(last.time).toBe('21:30');
    expect(addTrevi(a)).toBeNull();
  });
  it('retire le Forum romain sans toucher au reste, puis refuse un second retrait', () => {
    const base = buildVibiItinerary('2025-07-04');
    const r = removeForum(base)!;
    expect(r.days[0].map((s) => s.title)).not.toContain('Forum Romain');
    expect(r.days[0]).toHaveLength(base.days[0].length - 1);
    expect(r.days[1]).toEqual(base.days[1]);
    expect(removeForum(r)).toBeNull();
  });
  it('remplace la première activité du jour 2 en gardant son horaire', () => {
    const base = buildVibiItinerary('2025-07-04');
    const t = replaceTarget(base)!;
    expect(t.day).toBe(1);
    const n = replaceWith(base, t.day, t.stop.id, { title: 'Musée Borghèse', sub: 'x' })!;
    expect(n.days[1][0]).toMatchObject({ title: 'Musée Borghèse', time: t.stop.time });
    expect(base.days[1][0].title).toBe(t.stop.title);
  });
});
