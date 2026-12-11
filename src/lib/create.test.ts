import { describe, expect, it } from 'vitest';
import { buildManualItinerary, buildVibiFromDraft, daysBetween } from './itinerary';
import { budgetText, fmtAmount } from './cities';
import { makeDraft } from '../state/store';

describe('création d’itinéraire depuis les critères', () => {
  it('Vibi respecte les dates, les participants et les trajets choisis', () => {
    const d = { ...makeDraft(), startDate: '2026-12-11', endDate: '2026-12-14', adults: 2, children: 1, transportOut: 'Train · Paris → Rome' };
    const it = buildVibiFromDraft(d);
    expect(it.days).toHaveLength(4);
    expect(it.travelers).toBe(3);
    expect(it.transportOut).toBe('Train · Paris → Rome');
    expect(it.days[0].length).toBeGreaterThan(0);
  });
  it('au-delà du programme type, les jours restent vides (à compléter)', () => {
    const d = { ...makeDraft(), startDate: '2026-12-11', endDate: '2026-12-25' };
    const it = buildVibiFromDraft(d);
    expect(it.days).toHaveLength(daysBetween(d.startDate, d.endDate));
    expect(it.days[it.days.length - 1]).toEqual([]);
  });
  it('le budget saisi remplace la fourchette par défaut', () => {
    const d = makeDraft();
    expect(budgetText(d)).toBe(d.budget);
    expect(budgetText({ ...d, budgetMax: 1800, currency: 'EUR', budgetMode: 'person' })).toBe('Maximum 1 800 € · par personne');
    expect(budgetText({ ...d, budgetMax: 5000, currency: 'USD', budgetMode: 'group' })).toBe('Maximum 5 000 USD · pour le groupe');
    expect(fmtAmount(1234567)).toBe('1 234 567');
  });
  it('le programme manuel garde participants et budget du formulaire', () => {
    const d = { ...makeDraft(), adults: 3, children: 0, budgetMax: 900, currency: 'EUR', budgetMode: 'group' as const };
    const it = buildManualItinerary(d);
    expect(it.travelers).toBe(3);
    expect(it.budget).toContain('900');
  });
});
