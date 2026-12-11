import { describe, expect, it } from 'vitest';
import { durationOf, editStop, fmtDuration, parseDuration, reorderStops, withDuration } from './stops';
import type { Stop } from '../types';

const s = (id: string, time: string, sub = 'Visite guidée · 2 h'): Stop => ({ id, time, title: id, sub });

describe('durées', () => {
  it('formate et relit', () => {
    expect(fmtDuration(120)).toBe('2 h');
    expect(fmtDuration(90)).toBe('1 h 30');
    expect(fmtDuration(45)).toBe('45 min');
    expect(parseDuration('Visite guidée · 2 h')).toBe(120);
    expect(parseDuration('Site archéologique · 1 h 30 · Gratuit')).toBe(90);
    expect(parseDuration('Promenade · 45 min')).toBe(45);
    expect(parseDuration('Pause')).toBeNull();
  });
  it('durée explicite prioritaire', () => {
    expect(durationOf({ ...s('a', '09:00'), duration: 60 })).toBe(60);
    expect(durationOf(s('a', '09:00'))).toBe(120);
  });
  it('réécrit la durée dans le sous-titre', () => {
    expect(withDuration('Visite guidée · 2 h', 90)).toBe('Visite guidée · 1 h 30');
    expect(withDuration('Pause', 30)).toBe('Pause · 30 min');
  });
});

describe('editStop', () => {
  const it0 = { days: [[s('a', '09:00'), s('b', '12:30')], [s('c', '10:00')]] };
  it('change l\'heure et retrie', () => {
    const r = editStop(it0, 0, 'a', { time: '13:00' })!;
    expect(r.days[0].map((x) => x.id)).toEqual(['b', 'a']);
  });
  it('déplace sur un autre jour', () => {
    const r = editStop(it0, 0, 'a', { day: 1 })!;
    expect(r.days[0].map((x) => x.id)).toEqual(['b']);
    expect(r.days[1].map((x) => x.id)).toEqual(['a', 'c']);
  });
  it('met à jour durée et note, ignore note vide', () => {
    const r = editStop(it0, 0, 'a', { duration: 90, note: '  Billets pris ' })!;
    expect(r.days[0][0]).toMatchObject({ duration: 90, sub: 'Visite guidée · 1 h 30', note: 'Billets pris' });
    expect(editStop(r, 0, 'a', { note: '  ' })!.days[0][0].note).toBeUndefined();
  });
  it('refuse une étape ou un jour inexistant', () => {
    expect(editStop(it0, 0, 'zzz', {})).toBeNull();
    expect(editStop(it0, 0, 'a', { day: 5 })).toBeNull();
  });
});

describe('reorderStops', () => {
  it('conserve les horaires par emplacement', () => {
    const r = reorderStops([s('a', '09:00'), s('b', '12:30'), s('c', '15:00')], 2, 0);
    expect(r.map((x) => [x.id, x.time])).toEqual([['c', '09:00'], ['a', '12:30'], ['b', '15:00']]);
  });
  it('index invalide : inchangé', () => {
    const l = [s('a', '09:00')];
    expect(reorderStops(l, 0, 3)).toBe(l);
  });
});
