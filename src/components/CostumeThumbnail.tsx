import React from 'react';
import { ChickenCostume } from '../types';

interface CostumeThumbnailProps {
  costume: ChickenCostume;
  className?: string;
}

export const CostumeThumbnail: React.FC<CostumeThumbnailProps> = ({ costume, className = 'w-12 h-12' }) => {
  switch (costume) {
    case 'tuxedo':
      return (
        <div className={`${className} relative rounded-xl overflow-hidden bg-gradient-to-b from-slate-900 via-zinc-900 to-black flex items-center justify-center border border-slate-700/80 shadow-md`}>
          <svg viewBox="0 0 64 64" className="w-full h-full p-1" fill="none">
            {/* White Dress Shirt V-Chest */}
            <polygon points="18,12 46,12 32,46" fill="#ffffff" />
            <polygon points="28,20 36,20 32,40" fill="#f1f5f9" />
            {/* Jacket Lapels Left & Right */}
            <polygon points="12,10 24,10 30,36 12,48" fill="#18181b" />
            <polygon points="52,10 40,10 34,36 52,48" fill="#18181b" />
            {/* Lapel Satin Sheen Edge */}
            <line x1="24" y1="10" x2="30" y2="36" stroke="#52525b" strokeWidth="1.5" />
            <line x1="40" y1="10" x2="34" y2="36" stroke="#52525b" strokeWidth="1.5" />
            {/* Black Bowtie */}
            <polygon points="26,14 38,18 26,22" fill="#09090b" />
            <polygon points="38,14 26,18 38,22" fill="#09090b" />
            <circle cx="32" cy="18" r="2.5" fill="#27272a" />
            {/* Golden Buttons */}
            <circle cx="32" cy="38" r="2" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
            <circle cx="32" cy="46" r="2" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
            <circle cx="32" cy="54" r="2" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
          </svg>
        </div>
      );

    case 'engineer_vest':
      return (
        <div className={`${className} relative rounded-xl overflow-hidden bg-gradient-to-b from-orange-500 via-amber-500 to-orange-600 flex items-center justify-center border border-amber-300 shadow-md`}>
          <svg viewBox="0 0 64 64" className="w-full h-full p-1" fill="none">
            {/* Safety Orange Vest Body */}
            <path d="M16 12 L26 12 L32 26 L38 12 L48 12 L52 52 L12 52 Z" fill="#ea580c" />
            {/* Shoulder Straps (Reflective Silver) */}
            <rect x="20" y="12" width="6" height="40" fill="#ffffff" opacity="0.9" />
            <rect x="38" y="12" width="6" height="40" fill="#ffffff" opacity="0.9" />
            {/* Horizontal 3M Reflective Bands */}
            <rect x="13" y="32" width="38" height="5" fill="#fef08a" opacity="0.95" />
            <rect x="12" y="44" width="40" height="5" fill="#fef08a" opacity="0.95" />
            {/* Black Trim Edges */}
            <path d="M16 12 L26 12 L32 26 L38 12 L48 12" stroke="#0f172a" strokeWidth="1.5" />
            {/* Radio / ID Card Badge */}
            <rect x="15" y="18" width="8" height="10" rx="1" fill="#1e293b" />
            <rect x="17" y="21" width="4" height="4" fill="#38bdf8" />
          </svg>
        </div>
      );

    case 'superhero_cape':
      return (
        <div className={`${className} relative rounded-xl overflow-hidden bg-gradient-to-b from-red-600 via-rose-600 to-red-900 flex items-center justify-center border border-rose-400 shadow-md`}>
          <svg viewBox="0 0 64 64" className="w-full h-full p-1" fill="none">
            {/* Flowing Cape Geometry with Folds */}
            <path d="M22 14 Q32 18 42 14 L54 54 Q32 60 10 54 Z" fill="#dc2626" />
            <path d="M22 14 L10 54 Q20 58 32 54 L32 18 Z" fill="#b91c1c" />
            <path d="M32 18 L32 54 Q44 58 54 54 L42 14 Z" fill="#ef4444" />
            {/* Golden Solar Emblem Crest */}
            <circle cx="32" cy="18" r="7" fill="#fbbf24" stroke="#d97706" strokeWidth="1" />
            <path d="M32 13 L34 17 L38 18 L34 19 L32 23 L30 19 L26 18 L30 17 Z" fill="#78350f" />
            {/* Fast Wind Speed Lines */}
            <line x1="8" y1="28" x2="16" y2="28" stroke="#fecdd3" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <line x1="48" y1="36" x2="58" y2="36" stroke="#fecdd3" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          </svg>
        </div>
      );

    case 'lab_coat':
      return (
        <div className={`${className} relative rounded-xl overflow-hidden bg-gradient-to-b from-slate-100 via-slate-200 to-slate-300 flex items-center justify-center border border-slate-400 shadow-md`}>
          <svg viewBox="0 0 64 64" className="w-full h-full p-1" fill="none">
            {/* White Coat Silhouette */}
            <path d="M16 10 L28 10 L32 26 L36 10 L48 10 L52 54 L12 54 Z" fill="#f8fafc" />
            <path d="M16 10 L28 10 L32 26 L12 54 Z" fill="#e2e8f0" />
            {/* Left and Right Collars */}
            <polygon points="16,10 28,10 32,26 22,24" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <polygon points="48,10 36,10 32,26 42,24" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            {/* Breast Pocket with Pen & Flask */}
            <rect x="18" y="28" width="10" height="12" rx="1.5" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1" />
            <line x1="21" y1="24" x2="21" y2="30" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" />
            <line x1="24" y1="25" x2="24" y2="30" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
            {/* Stethoscope Tube */}
            <path d="M26 12 Q32 28 38 12" stroke="#475569" strokeWidth="1.5" fill="none" />
            <circle cx="32" cy="24" r="2.5" fill="#64748b" />
          </svg>
        </div>
      );

    case 'leather_jacket':
      return (
        <div className={`${className} relative rounded-xl overflow-hidden bg-gradient-to-b from-zinc-800 via-zinc-900 to-black flex items-center justify-center border border-zinc-600 shadow-md`}>
          <svg viewBox="0 0 64 64" className="w-full h-full p-1" fill="none">
            {/* Black Biker Leather Base */}
            <path d="M14 12 L28 12 L34 26 L38 12 L50 12 L54 54 L10 54 Z" fill="#18181b" />
            {/* Wide Biker Lapels */}
            <polygon points="14,12 28,12 32,28 18,32" fill="#27272a" stroke="#3f3f46" strokeWidth="1" />
            <polygon points="50,12 38,12 34,28 46,32" fill="#27272a" stroke="#3f3f46" strokeWidth="1" />
            {/* Asymmetrical Diagonal Chrome Zipper */}
            <line x1="30" y1="14" x2="22" y2="54" stroke="#e2e8f0" strokeWidth="2.5" strokeDasharray="2 1" />
            {/* Chrome Studs on Collar */}
            <circle cx="18" cy="18" r="1.5" fill="#f8fafc" />
            <circle cx="46" cy="18" r="1.5" fill="#f8fafc" />
            <circle cx="22" cy="26" r="1.5" fill="#f8fafc" />
            <circle cx="42" cy="26" r="1.5" fill="#f8fafc" />
            {/* Waist Belt with Metal Buckle */}
            <rect x="10" y="48" width="44" height="6" fill="#09090b" />
            <rect x="26" y="46" width="10" height="10" rx="1" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />
          </svg>
        </div>
      );

    case 'hawaiian_shirt':
      return (
        <div className={`${className} relative rounded-xl overflow-hidden bg-gradient-to-b from-sky-400 via-teal-500 to-emerald-600 flex items-center justify-center border border-teal-300 shadow-md`}>
          <svg viewBox="0 0 64 64" className="w-full h-full p-1" fill="none">
            {/* Cyan Ocean Tropical Shirt Base */}
            <path d="M14 12 L28 12 L32 24 L36 12 L50 12 L54 52 L10 52 Z" fill="#0284c7" />
            {/* Open Relaxed Tropical Collar */}
            <polygon points="14,12 28,12 24,24 12,18" fill="#fef08a" />
            <polygon points="50,12 36,12 40,24 52,18" fill="#fef08a" />
            {/* Hibiscus Tropical Flowers */}
            <circle cx="24" cy="34" r="5" fill="#f43f5e" />
            <circle cx="24" cy="34" r="2" fill="#fde047" />
            <circle cx="42" cy="40" r="5" fill="#f43f5e" />
            <circle cx="42" cy="40" r="2" fill="#fde047" />
            <circle cx="36" cy="24" r="4" fill="#fbbf24" />
            <circle cx="36" cy="24" r="1.5" fill="#ffffff" />
            {/* Palm Frond Green Leaves */}
            <path d="M16 42 Q22 38 24 46 Q18 48 16 42 Z" fill="#10b981" />
            <path d="M44 26 Q50 22 52 30 Q46 32 44 26 Z" fill="#10b981" />
          </svg>
        </div>
      );

    case 'royal_mantle':
      return (
        <div className={`${className} relative rounded-xl overflow-hidden bg-gradient-to-b from-purple-700 via-purple-900 to-indigo-950 flex items-center justify-center border border-amber-400 shadow-md`}>
          <svg viewBox="0 0 64 64" className="w-full h-full p-1" fill="none">
            {/* Imperial Velvet Purple Cloak Body */}
            <path d="M18 16 L46 16 L54 54 Q32 58 10 54 Z" fill="#6b21a8" />
            {/* Ermine White Fur Collar with Black Spots */}
            <path d="M14 12 Q32 20 50 12 L46 24 Q32 30 18 24 Z" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1" />
            <circle cx="24" cy="18" r="1" fill="#09090b" />
            <circle cx="32" cy="22" r="1" fill="#09090b" />
            <circle cx="40" cy="18" r="1" fill="#09090b" />
            {/* Gold Brocade Embroidered Trim */}
            <path d="M10 54 Q32 58 54 54" stroke="#fbbf24" strokeWidth="3" />
            <path d="M10 54 Q32 58 54 54" stroke="#d97706" strokeWidth="1" strokeDasharray="3 1" />
            {/* Golden Royal Clasp Chain */}
            <line x1="22" y1="24" x2="42" y2="24" stroke="#fbbf24" strokeWidth="2" />
            <circle cx="22" cy="24" r="2.5" fill="#f59e0b" />
            <circle cx="42" cy="24" r="2.5" fill="#f59e0b" />
          </svg>
        </div>
      );

    case 'wizard_robe':
      return (
        <div className={`${className} relative rounded-xl overflow-hidden bg-gradient-to-b from-indigo-800 via-indigo-950 to-slate-950 flex items-center justify-center border border-indigo-400 shadow-md`}>
          <svg viewBox="0 0 64 64" className="w-full h-full p-1" fill="none">
            {/* Mystical Robe Drapery */}
            <path d="M16 12 L48 12 L54 54 L10 54 Z" fill="#312e81" />
            <path d="M28 12 L32 54 L36 12 Z" fill="#1e1b4b" opacity="0.6" />
            {/* Arcane Mystic Glowing Constellations & Stars */}
            <polygon points="24,24 26,28 30,28 27,31 28,35 24,32 20,35 21,31 18,28 22,28" fill="#facc15" />
            <polygon points="42,34 43.5,37 47,37 44,39.5 45,43 42,40.5 39,43 40,39.5 37,37 40.5,37" fill="#facc15" />
            {/* Glowing Rune Sigils */}
            <circle cx="32" cy="20" r="3" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx="32" cy="20" r="1" fill="#38bdf8" />
            {/* Gold Rune Hem Border */}
            <line x1="10" y1="52" x2="54" y2="52" stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 2" />
          </svg>
        </div>
      );

    case 'armor_plate':
      return (
        <div className={`${className} relative rounded-xl overflow-hidden bg-gradient-to-b from-slate-300 via-slate-400 to-slate-600 flex items-center justify-center border border-slate-300 shadow-md`}>
          <svg viewBox="0 0 64 64" className="w-full h-full p-1" fill="none">
            {/* Steel Plate Breastplate */}
            <path d="M16 12 L48 12 L52 50 L32 56 L12 50 Z" fill="#64748b" />
            <path d="M16 12 L32 12 L32 56 L12 50 Z" fill="#94a3b8" />
            {/* Central Ridge Fluting */}
            <line x1="32" y1="12" x2="32" y2="56" stroke="#e2e8f0" strokeWidth="2" />
            {/* Gold Rivets and Reinforcements */}
            <circle cx="20" cy="18" r="2" fill="#fbbf24" stroke="#b45309" strokeWidth="0.5" />
            <circle cx="44" cy="18" r="2" fill="#fbbf24" stroke="#b45309" strokeWidth="0.5" />
            <circle cx="20" cy="42" r="2" fill="#fbbf24" stroke="#b45309" strokeWidth="0.5" />
            <circle cx="44" cy="42" r="2" fill="#fbbf24" stroke="#b45309" strokeWidth="0.5" />
            {/* Steel Chestplate Cross Embattle */}
            <path d="M22 30 L42 30" stroke="#334155" strokeWidth="2" />
            <path d="M26 38 L38 38" stroke="#334155" strokeWidth="2" />
          </svg>
        </div>
      );

    case 'none':
    default:
      return (
        <div className={`${className} relative rounded-xl overflow-hidden bg-gradient-to-b from-slate-800 via-slate-850 to-slate-900 flex items-center justify-center border border-slate-700 shadow-md`}>
          <svg viewBox="0 0 64 64" className="w-full h-full p-1" fill="none">
            {/* Natural Feathers & Wing Silhouette */}
            <path d="M20 22 C20 14 36 10 44 18 C52 26 48 44 38 48 C28 52 18 42 20 22 Z" fill="#f8fafc" opacity="0.8" />
            <path d="M24 28 C28 20 40 18 44 26 C46 34 38 44 32 44 C26 44 22 36 24 28 Z" fill="#fbbf24" opacity="0.6" />
            {/* Gentle Sparkles */}
            <circle cx="16" cy="18" r="2" fill="#38bdf8" />
            <circle cx="48" cy="46" r="1.5" fill="#facc15" />
          </svg>
        </div>
      );
  }
};
