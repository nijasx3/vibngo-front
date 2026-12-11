import { describe, expect, it } from 'vitest';
import { buildNotifications } from './notifications';
import { levelOf } from './progress';
import { buildVibiItinerary } from './itinerary';
import type { Parameters } from '../types';

const params: Parameters = { geo: true, visibility: true, dataSharing: false, notif: true, itineraryChanges: true, friendActivity: true };
const base = { trip: null, params, request: 'pending' as const, messages: { ines: [{ id: 'a', from: 'them' as const, text: 'Salut', time: '09:41', unread: true }] }, collab: null, read: [] };
const ids = (o: Parameters | undefined, extra = {}) => buildNotifications({ ...base, params: o ?? params, ...extra }).map((n) => n.id);

describe('niveaux et XP', () => {
  it('100 XP par niveau, le premier souvenir (20 XP) laisse au niveau 1', () => {
    expect(levelOf(0).level).toBe(1);
    expect(levelOf(20)).toMatchObject({ level: 1, next: 100, ratio: 0.2 });
    expect(levelOf(100).level).toBe(2);
  });
});

describe('notifications dérivées de l’état', () => {
  it('sans voyage : demande d’ami et message non lu seulement', () => {
    expect(ids(undefined)).toEqual(['friend-request', 'msg-ines']);
  });
  it('avec un voyage : suggestion, événement proche et préparatifs Tokyo', () => {
    const trip = buildVibiItinerary('2026-07-04');
    expect(ids(undefined, { trip })).toEqual(['friend-request', 'msg-ines', 'vibi-suggestion', 'event-nearby', 'tokyo-prep']);
  });
  it('les réglages coupent les alertes correspondantes', () => {
    const trip = buildVibiItinerary('2026-07-04');
    expect(ids({ ...params, notif: false }, { trip })).not.toContain('event-nearby');
    expect(ids({ ...params, itineraryChanges: false }, { trip })).not.toContain('vibi-suggestion');
  });
  it('l’activité d’un ami n’arrive qu’après avoir accepté Claire, et si géoloc + activités des amis sont actives', () => {
    const trip = buildVibiItinerary('2026-07-04');
    expect(ids(undefined, { trip })).not.toContain('friend-place');
    expect(ids(undefined, { trip, request: 'accepted' })).toContain('friend-place');
    expect(ids({ ...params, geo: false }, { trip, request: 'accepted' })).not.toContain('friend-place');
  });
  it('un message lu ou une demande traitée disparaît ; la collaboration acceptée apparaît', () => {
    expect(ids(undefined, { messages: { ines: [{ id: 'a', from: 'them', text: 'x', time: '09:41', unread: false }] }, request: 'declined' })).toEqual([]);
    const collab = { friendId: 'marie', name: 'Marie Leclerc', access: 'edit' as const, status: 'accepted' as const };
    expect(ids(undefined, { collab })).toContain('shared');
  });
  it('lue = plus de pastille pour les notifications ordinaires', () => {
    const trip = buildVibiItinerary('2026-07-04');
    const n = buildNotifications({ ...base, trip, read: ['tokyo-prep'] }).find((x) => x.id === 'tokyo-prep');
    expect(n?.unread).toBe(false);
  });
});
