import type { ChatMsg, Collab, Itinerary, Parameters, RequestState } from '../types';
import { personById } from '../api/mockApi';

export interface Notif { id: string; title: string; text: string; time?: string; to: string; unread: boolean; section: 'today' | 'earlier' }

interface Input {
  trip: Itinerary | null; params: Parameters; request: RequestState; messages: Record<string, ChatMsg[]>; collab: Collab | null; read: string[];
}

/** Notifications dérivées de l'état de l'application (il n'y a pas de back) : demande d'ami, messages, suggestions, alertes de proximité… */
export function buildNotifications({ trip, params, request, messages, collab, read }: Input): Notif[] {
  const out: Notif[] = [];
  const add = (n: Omit<Notif, 'unread'>, alwaysUnread = false) => out.push({ ...n, unread: alwaysUnread || !read.includes(n.id) });
  if (request === 'pending') add({ id: 'friend-request', title: 'Demande d’ami', text: 'Claire M. souhaite t’ajouter', to: '/request', section: 'today' }, true);
  for (const [fid, list] of Object.entries(messages)) {
    const last = [...list].reverse().find((m) => m.unread);
    if (last) add({ id: `msg-${fid}`, title: `Nouveau message d’${personById(fid)?.name.split(' ')[0] ?? ''}`, text: `${personById(fid)?.name.split(' ')[0]} t’a envoyé un message.`, time: last.time, to: `/messages/${fid}`, section: 'today' }, true);
  }
  if (trip && params.itineraryChanges) add({ id: 'vibi-suggestion', title: 'Suggestion de Vibi', text: 'Une alternative pour ton programme à Rome.', time: '09:10', to: '/trip', section: 'today' });
  if (trip && params.notif) add({ id: 'event-nearby', title: 'Événement à proximité', text: 'Balade photo autour du Colisée', time: '09:10', to: '/nearby/event', section: 'today' });
  if (trip && params.friendActivity && params.geo && request === 'accepted') add({ id: 'friend-place', title: 'Près de toi', text: 'Claire a aimé la Terrasse du Pincio.', time: '09:10', to: '/nearby/place', section: 'today' });
  if (collab?.status === 'accepted') add({ id: 'shared', title: 'Itinéraire partagé', text: `${collab.name.split(' ')[0]} a rejoint ton voyage à ${trip?.destination.split(',')[0] ?? 'Rome'}.`, to: '/trip/collaborate', section: 'today' });
  if (trip) add({ id: 'tokyo-prep', title: 'Préparatifs pour Tokyo', text: 'Retrouve les démarches avant ton départ.', time: 'Hier', to: '/upcoming/tokyo', section: 'earlier' });
  return out;
}
