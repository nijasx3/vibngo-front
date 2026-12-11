import { createElement, useContext } from 'react';
import * as L from 'lucide-react-native';
import { COLORS, parse } from './tw';
import { TextCtx } from './prim';

interface IconProps { size?: number; strokeWidth?: number; className?: string; color?: string; fill?: string; style?: any; 'aria-label'?: string; 'aria-hidden'?: boolean; absoluteStrokeWidth?: boolean }
/** Adapte une icône lucide : accepte className (couleur/taille Tailwind) et suit la couleur du texte courant comme `currentColor`. */
function wrap(Icon: any) {
  return function WebIcon({ className, color, fill, size, style, ...r }: IconProps) {
    const ctx = useContext(TextCtx);
    const p = parse(className);
    const c = color ?? (p.text.color as string | undefined) ?? (ctx.color as string | undefined) ?? COLORS.brun;
    const dim = size ?? (typeof p.view.width === 'number' ? p.view.width : undefined) ?? 24;
    const { width, height, ...v } = p.view as any;
    void width; void height;
    return createElement(Icon, { ...r, size: dim, color: c, fill: fill === 'currentColor' ? c : fill ?? 'none', style: [{ flexShrink: 0 }, v, style] });
  };
}
export const ArrowDown = wrap((L as any).ArrowDown);
export const ArrowLeft = wrap((L as any).ArrowLeft);
export const ArrowUp = wrap((L as any).ArrowUp);
export const Bell = wrap((L as any).Bell);
export const Bookmark = wrap((L as any).Bookmark);
export const CalendarDays = wrap((L as any).CalendarDays);
export const Check = wrap((L as any).Check);
export const ChevronRight = wrap((L as any).ChevronRight);
export const Cloud = wrap((L as any).Cloud);
export const Download = wrap((L as any).Download);
export const FileText = wrap((L as any).FileText);
export const Footprints = wrap((L as any).Footprints);
export const GripVertical = wrap((L as any).GripVertical);
export const Heart = wrap((L as any).Heart);
export const House = wrap((L as any).House);
export const ImageOff = wrap((L as any).ImageOff);
export const Landmark = wrap((L as any).Landmark);
export const Link2 = wrap((L as any).Link2);
export const Lock = wrap((L as any).Lock);
export const Map = wrap((L as any).Map);
export const MapPin = wrap((L as any).MapPin);
export const MessageCircle = wrap((L as any).MessageCircle);
export const Palette = wrap((L as any).Palette);
export const Pencil = wrap((L as any).Pencil);
export const Plus = wrap((L as any).Plus);
export const Route = wrap((L as any).Route);
export const Search = wrap((L as any).Search);
export const Settings = wrap((L as any).Settings);
export const Share2 = wrap((L as any).Share2);
export const ShieldCheck = wrap((L as any).ShieldCheck);
export const SlidersHorizontal = wrap((L as any).SlidersHorizontal);
export const Smartphone = wrap((L as any).Smartphone);
export const Star = wrap((L as any).Star);
export const User = wrap((L as any).User);
export const Users = wrap((L as any).Users);
export const Utensils = wrap((L as any).Utensils);
export const X = wrap((L as any).X);
export const ChevronLeft = wrap((L as any).ChevronLeft);
export const EllipsisVertical = wrap((L as any).EllipsisVertical);
export const Plane = wrap((L as any).Plane);
export const Wallet = wrap((L as any).Wallet);
export const Bed = wrap((L as any).Bed);
export const Bus = wrap((L as any).Bus);
export const TrainFront = wrap((L as any).TrainFront);
export const Car = wrap((L as any).Car);
export const Minus = wrap((L as any).Minus);
export const ChevronDown = wrap((L as any).ChevronDown);
export const ChevronUp = wrap((L as any).ChevronUp);
