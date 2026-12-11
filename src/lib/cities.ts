import type { Draft } from '../types';

export interface City { name: string; country: string; image?: string }
/** Villes proposées dans le formulaire de création (liste du design + Paris, ville de départ par défaut). */
export const CITIES: City[] = [
  { name: 'Amsterdam', country: 'Pays-Bas' }, { name: 'Athènes', country: 'Grèce' }, { name: 'Barcelone', country: 'Espagne' },
  { name: 'Berlin', country: 'Allemagne' }, { name: 'Copenhague', country: 'Danemark' }, { name: 'Cracovie', country: 'Pologne' },
  { name: 'Dakar', country: 'Sénégal' }, { name: 'Dublin', country: 'Irlande' }, { name: 'Édimbourg', country: 'Royaume-Uni' },
  { name: 'Essaouira', country: 'Maroc' }, { name: 'Kyoto', country: 'Japon', image: 'kyoto.jpg' }, { name: 'Paris', country: 'France' },
  { name: 'Rome', country: 'Italie', image: 'rome.jpg' },
];
export const cityLabel = (c: City) => `${c.name}, ${c.country}`;
export const STOPOVER_SUGGESTIONS = ['Florence', 'Bologne'];
export const LODGINGS: [string, string][] = [
  ['Hôtel', 'Chambre et services sur place'], ['Appartement', 'Un logement indépendant'], ['Auberge de jeunesse', 'Chambre privée ou partagée'],
  ['Chambre d’hôtes', 'Un séjour chez un hôte'], ['Camping', 'Tente, emplacement ou bungalow'], ['Chez des proches', 'Famille ou amis sur place'],
];
export const MODES = ['Avion', 'Bus', 'Train', 'Voiture'] as const;
export const CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF'];

export const fmtAmount = (n: number) => n.toLocaleString('fr-FR').replace(/ | /g, ' ');
/** Texte du critère « Budget » : fourchette par défaut, ou plafond saisi. */
export const budgetText = (d: Pick<Draft, 'budget' | 'budgetMax' | 'budgetMode' | 'currency'>) =>
  d.budgetMax ? `Maximum ${fmtAmount(d.budgetMax)} ${d.currency === 'EUR' ? '€' : d.currency} · ${d.budgetMode === 'person' ? 'par personne' : 'pour le groupe'}` : d.budget;
/** Trajets aller et retour tels qu'enregistrés dans l'itinéraire. */
export const routeText = (mode: string, from: string, to: string) => `${mode} · ${from} → ${to}`;
