import { IMAGES } from './images';
/** Source d'image pour un nom de fichier du dossier assets/img (ex. « rome.jpg », « trophies/x.png »). */
export const img = (name: string): number => IMAGES[name];
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
