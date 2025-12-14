import { TileStyle } from './types';

export const GRID_SIZE = 4;

export const TILE_STYLES: Record<string | number, TileStyle> = {
  0: { bg: 'bg-white/20', text: 'text-transparent' },
  2: { bg: 'bg-white/80', text: 'text-slate-600' },
  4: { bg: 'bg-indigo-50/90', text: 'text-slate-700' },
  8: { bg: 'bg-indigo-200', text: 'text-white' },
  16: { bg: 'bg-violet-300', text: 'text-white' },
  32: { bg: 'bg-purple-300', text: 'text-white' },
  64: { bg: 'bg-fuchsia-300', text: 'text-white' },
  128: { bg: 'bg-pink-300', text: 'text-white', fontSize: 'text-3xl' },
  256: { bg: 'bg-rose-300', text: 'text-white', fontSize: 'text-3xl' },
  512: { 
    bg: 'bg-gradient-to-br from-orange-300 to-red-300', 
    text: 'text-white', 
    shadow: 'shadow-[0_0_15px_rgba(253,186,116,0.6)]',
    fontSize: 'text-3xl'
  },
  1024: { 
    bg: 'bg-gradient-to-br from-emerald-300 to-teal-300', 
    text: 'text-white', 
    shadow: 'shadow-[0_0_15px_rgba(110,231,183,0.6)]',
    fontSize: 'text-2xl'
  },
  2048: { 
    bg: 'bg-gradient-to-br from-cyan-400 via-blue-400 to-indigo-400', 
    text: 'text-white', 
    shadow: 'shadow-[0_0_25px_rgba(34,211,238,0.8)]',
    fontSize: 'text-2xl'
  },
  // Fallback for higher numbers
  SUPER: { 
    bg: 'bg-slate-800', 
    text: 'text-white',
    fontSize: 'text-xl'
  }
};

export const getTileStyle = (value: number): TileStyle => {
  if (value <= 2048) {
    return TILE_STYLES[value] || TILE_STYLES[0];
  }
  return TILE_STYLES['SUPER'];
};