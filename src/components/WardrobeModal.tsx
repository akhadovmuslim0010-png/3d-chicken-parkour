import React, { useState } from 'react';
import { X, Feather, Shirt, Check } from 'lucide-react';
import { GameSettings, ChickenSkin, ChickenHat, ChickenCostume } from '../types';
import { ChickenPreview3D } from './ChickenPreview3D';
import { CostumeThumbnail } from './CostumeThumbnail';
import { getTranslation } from '../i18n/translations';

interface WardrobeModalProps {
  isOpen: boolean;
  settings: GameSettings;
  onClose: () => void;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
}

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  isOpen,
  settings,
  onClose,
  onUpdateSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'skins' | 'hats' | 'costumes'>('skins');
  const t = getTranslation(settings.language);

  if (!isOpen) return null;

  const skins: { id: ChickenSkin; name: string; icon: string; desc: string; badge: string; color: string }[] = [
    { id: 'white', name: 'Classic White', icon: '🐔', desc: 'Traditional farm chicken with bright red comb', badge: 'Classic', color: 'from-slate-100 to-slate-200 text-slate-900 border-slate-300' },
    { id: 'golden', name: 'Golden Legend', icon: '🐓', desc: 'Shimmering metallic gold feathers', badge: 'Legendary', color: 'from-amber-400 to-amber-600 text-slate-950 border-amber-400' },
    { id: 'rooster', name: 'Crimson Rooster', icon: '🦃', desc: 'Fiery red and crimson battle plumage', badge: 'Rare', color: 'from-red-600 to-rose-800 text-white border-red-500' },
    { id: 'black', name: 'Obsidian Black', icon: '🦅', desc: 'Gothic pitch black Ayam Cemani breed', badge: 'Dark', color: 'from-zinc-900 to-black text-emerald-400 border-zinc-700' },
    { id: 'chick', name: 'Yellow Chick', icon: '🐥', desc: 'Soft fuzzy golden fluffy baby chick', badge: 'Cute', color: 'from-yellow-300 to-amber-400 text-amber-950 border-yellow-300' },
    { id: 'rainbow', name: 'Cosmic Spectrum', icon: '✨', desc: 'Rainbow shifting iridescent plumage', badge: 'Magic', color: 'from-pink-500 via-purple-500 to-cyan-400 text-white border-pink-400' },
    { id: 'phoenix', name: 'Fire Phoenix', icon: '🔥', desc: 'Molten lava sparks and flame feathers', badge: 'Mythic', color: 'from-orange-500 to-red-600 text-yellow-200 border-orange-400' },
    { id: 'cyberpunk', name: 'Cyber Neon', icon: '⚡', desc: 'Glowing neon circuits and cybernetic plating', badge: 'Cyber', color: 'from-cyan-500 to-fuchsia-600 text-white border-cyan-400' },
    { id: 'peacock', name: 'Peacock Emerald', icon: '🦚', desc: 'Iridescent teal and emerald plumage', badge: 'Exotic', color: 'from-teal-600 to-blue-700 text-amber-200 border-teal-400' },
    { id: 'silver', name: 'Titanium Silver', icon: '🛡️', desc: 'Polished chrome metallic armor plating', badge: 'Metallic', color: 'from-slate-300 to-slate-500 text-slate-950 border-slate-300' },
    { id: 'spotted', name: 'Speckled Sussex', icon: '🥚', desc: 'Brown speckled barnyard heritage breed', badge: 'Rustic', color: 'from-amber-800 to-amber-950 text-amber-100 border-amber-700' },
    { id: 'emerald', name: 'Emerald Jewel', icon: '💎', desc: 'Deep jade green plumage with golden sheen', badge: 'Jewel', color: 'from-emerald-600 to-emerald-900 text-emerald-100 border-emerald-400' },
    { id: 'shadow', name: 'Shadow Wraith', icon: '🌌', desc: 'Mystic dark purple spectral mist', badge: 'Phantom', color: 'from-purple-950 to-slate-950 text-purple-300 border-purple-800' },
  ];

  const hats: { id: ChickenHat; name: string; icon: string; desc: string; tag: string }[] = [
    { id: 'none', name: 'None (Natural)', icon: '❌', desc: 'Natural free chicken head', tag: 'Natural' },
    { id: 'engineer', name: 'Hard Hat', icon: '👷', desc: 'Yellow construction safety helmet with lamp', tag: 'Builder' },
    { id: 'aviator', name: 'Aviator Cap', icon: '🧑‍✈️', desc: 'Leather flight helmet and vintage goggles', tag: 'Aviation' },
    { id: 'graduate', name: 'Graduation Cap', icon: '🎓', desc: 'Scholarly square mortarboard with tassel', tag: 'Scholar' },
    { id: 'beret', name: 'French Beret', icon: '🎨', desc: 'Classic black artist wool beret', tag: 'Artist' },
    { id: 'fedora', name: 'Gentleman Fedora', icon: '🕵️', desc: 'Smart brown felt fedora hat', tag: 'Gentleman' },
    { id: 'crown', name: 'Royal Crown', icon: '👑', desc: 'Gilded golden crown with ruby jewels', tag: 'Royal' },
    { id: 'cowboy', name: 'Cowboy Hat', icon: '🤠', desc: 'Stetson leather wild west hat', tag: 'Western' },
    { id: 'viking', name: 'Viking Helmet', icon: '⚔️', desc: 'Iron warrior helmet with horns', tag: 'Warrior' },
    { id: 'chef', name: 'Chef Toque', icon: '👨‍🍳', desc: 'Crisp white pleated culinary chef hat', tag: 'Kitchen' },
    { id: 'wizard', name: 'Wizard Hat', icon: '🧙‍♂️', desc: 'Starred midnight blue pointed mage hat', tag: 'Arcane' },
    { id: 'tophat', name: 'Silk Top Hat', icon: '🎩', desc: 'Classy black silk formal top hat', tag: 'Classic' },
    { id: 'pirate', name: 'Pirate Tricorn', icon: '🏴‍☠️', desc: 'Gold-trimmed pirate captain hat', tag: 'Pirate' },
    { id: 'beanie', name: 'Winter Beanie', icon: '🧶', desc: 'Cozy red knit wool cap with pompom', tag: 'Winter' },
    { id: 'cap', name: 'Baseball Snapback', icon: '🧢', desc: 'Sporty athletic streetwear cap', tag: 'Sport' },
    { id: 'party', name: 'Party Cone', icon: '🎉', desc: 'Festive colorful striped celebration hat', tag: 'Party' },
    { id: 'space_helmet', name: 'Space Helmet', icon: '🚀', desc: 'Astronaut gold visor glass helmet', tag: 'Cosmos' },
    { id: 'ninja_headband', name: 'Ninja Headband', icon: '🥷', desc: 'Crimson shinobi forehead protector', tag: 'Ninja' },
    { id: 'sombrero', name: 'Mexican Sombrero', icon: '🇲🇽', desc: 'Wide-brimmed festive woven straw sombrero', tag: 'Fiesta' },
    { id: 'detective', name: 'Detective Deerstalker', icon: '🕵️‍♂️', desc: 'Tweed Sherlock Holmes detective cap', tag: 'Mystery' },
  ];

  const costumes: { id: ChickenCostume; name: string; icon: string; desc: string; tag: string; color: string }[] = [
    { id: 'none', name: 'None (Natural)', icon: '✨', desc: 'Natural feathers and agile frame', tag: 'Natural', color: 'from-slate-700 to-slate-800 text-slate-300 border-slate-700' },
    { id: 'engineer_vest', name: 'Safety Vest', icon: '🦺', desc: 'High-visibility neon orange builder vest', tag: 'Worker', color: 'from-orange-500 to-amber-600 text-white border-orange-400' },
    { id: 'tuxedo', name: 'Formal Tuxedo', icon: '🤵', desc: 'Sharp black tailored formal suit', tag: 'Gentleman', color: 'from-slate-900 to-black text-white border-slate-700' },
    { id: 'superhero_cape', name: 'Hero Cape', icon: '🦸', desc: 'Flowing aerodynamic red superhero cape', tag: 'Hero', color: 'from-red-600 to-rose-700 text-white border-red-400' },
    { id: 'lab_coat', name: 'Scientist Lab Coat', icon: '🥼', desc: 'Pristine white research laboratory coat', tag: 'Science', color: 'from-slate-100 to-slate-300 text-slate-950 border-slate-300' },
    { id: 'leather_jacket', name: 'Biker Jacket', icon: '🧥', desc: 'Tough black leather jacket with studs', tag: 'Biker', color: 'from-zinc-800 to-zinc-950 text-amber-400 border-zinc-700' },
    { id: 'hawaiian_shirt', name: 'Hawaiian Shirt', icon: '🌺', desc: 'Tropical hibiscus floral summer print', tag: 'Summer', color: 'from-teal-500 to-cyan-600 text-white border-teal-400' },
    { id: 'royal_mantle', name: 'Royal Mantle', icon: '👑', desc: 'Velvet imperial robe with ermine fur', tag: 'Royal', color: 'from-purple-600 to-rose-700 text-yellow-300 border-purple-400' },
    { id: 'wizard_robe', name: 'Mage Robe', icon: '🧙', desc: 'Arcane celestial wizard cloak', tag: 'Arcane', color: 'from-indigo-600 to-blue-800 text-cyan-200 border-indigo-400' },
    { id: 'armor_plate', name: 'Knight Armor', icon: '🛡️', desc: 'Steel knight cuirass and pauldrons', tag: 'Knight', color: 'from-slate-400 to-slate-600 text-white border-slate-300' },
  ];

  return (
    <div id="wardrobe-modal" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-5xl overflow-hidden shadow-2xl flex flex-col max-h-[94vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-xl shadow-inner">
              🎨
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">{t.wardrobeTitle}</h2>
              <p className="text-xs text-slate-400">{t.wardrobeSubtitle}</p>
            </div>
          </div>
          <button
            id="close-wardrobe-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs (3 Tabs: Skins, Hats, Costumes) */}
        <div className="grid grid-cols-3 p-2 bg-slate-950/70 border-b border-slate-800 gap-2 text-xs font-bold">
          <button
            id="wardrobe-tab-skins"
            onClick={() => setActiveTab('skins')}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              activeTab === 'skins'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-1 ring-amber-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Feather className="w-4 h-4" /> <span className="truncate">{t.tabSkins} ({skins.length})</span>
          </button>
          <button
            id="wardrobe-tab-hats"
            onClick={() => setActiveTab('hats')}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              activeTab === 'hats'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-1 ring-amber-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <span>👒</span> <span className="truncate">{t.tabHats} ({hats.length})</span>
          </button>
          <button
            id="wardrobe-tab-costumes"
            onClick={() => setActiveTab('costumes')}
            className={`py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all ${
              activeTab === 'costumes'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-1 ring-amber-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Shirt className="w-4 h-4" /> <span className="truncate">{t.tabCostumes} ({costumes.length})</span>
          </button>
        </div>

        {/* Modal Main Body: 3D Preview (Left) + Options List (Right) */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[380px] max-h-[66vh]">
          {/* 3D Chicken Preview Panel */}
          <div className="lg:col-span-5 p-4 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-950/40 flex flex-col items-center justify-center relative">
            <ChickenPreview3D
              skin={settings.skin}
              hat={settings.hat || 'none'}
              costume={settings.costume || 'none'}
              neckwear="none"
              className="w-full h-full min-h-[260px] lg:min-h-[360px]"
            />
          </div>

          {/* Options Grid */}
          <div className="lg:col-span-7 p-4 sm:p-5 overflow-y-auto space-y-4 max-h-[66vh]">
            {/* 1. SKINS */}
            {activeTab === 'skins' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {t.tabSkins} ({skins.length})
                  </span>
                  <span className="text-xs text-amber-400 font-semibold">
                    Current: {skins.find((s) => s.id === settings.skin)?.name}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {skins.map((s) => {
                    const active = settings.skin === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        id={`skin-option-${s.id}`}
                        onClick={() => onUpdateSettings({ skin: s.id })}
                        className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex items-center gap-3 group ${
                          active
                            ? 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400 shadow-lg'
                            : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 hover:border-slate-500'
                        }`}
                      >
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl shadow bg-gradient-to-br border ${s.color} group-hover:scale-105 transition-transform`}
                        >
                          {s.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-white flex items-center justify-between">
                            <span className="truncate">{s.name}</span>
                            <span className="text-[10px] bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded border border-slate-700 ml-1">
                              {s.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">{s.desc}</p>
                        </div>
                        {active && (
                          <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. HATS */}
            {activeTab === 'hats' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {t.tabHats} ({hats.length})
                  </span>
                  <span className="text-xs text-amber-400 font-semibold">
                    Current: {hats.find((h) => h.id === (settings.hat || 'none'))?.name}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {hats.map((h) => {
                    const active = (settings.hat || 'none') === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        id={`hat-option-${h.id}`}
                        onClick={() => onUpdateSettings({ hat: h.id })}
                        className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex items-center gap-3 group ${
                          active
                            ? 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400 shadow-lg'
                            : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 hover:border-slate-500'
                        }`}
                      >
                        <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-2xl shadow group-hover:scale-105 transition-transform">
                          {h.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-white flex items-center justify-between">
                            <span className="truncate">{h.name}</span>
                            <span className="text-[10px] bg-slate-800 text-sky-300 px-1.5 py-0.5 rounded border border-slate-700 ml-1">
                              {h.tag}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">{h.desc}</p>
                        </div>
                        {active && (
                          <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. COSTUMES */}
            {activeTab === 'costumes' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {t.tabCostumes} ({costumes.length})
                  </span>
                  <span className="text-xs text-amber-400 font-semibold">
                    Current: {costumes.find((c) => c.id === (settings.costume || 'none'))?.name}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {costumes.map((c) => {
                    const active = (settings.costume || 'none') === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        id={`costume-option-${c.id}`}
                        onClick={() => onUpdateSettings({ costume: c.id })}
                        className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex items-center gap-3 group ${
                          active
                            ? 'bg-emerald-500/20 border-emerald-400 ring-2 ring-emerald-400 shadow-lg'
                            : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 hover:border-slate-500'
                        }`}
                      >
                        <CostumeThumbnail
                          costume={c.id}
                          className="w-12 h-12 shrink-0 group-hover:scale-105 transition-transform"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-white flex items-center justify-between">
                            <span className="truncate">{c.name}</span>
                            <span className="text-[10px] bg-slate-800 text-emerald-300 px-1.5 py-0.5 rounded border border-slate-700 ml-1">
                              {c.tag}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">{c.desc}</p>
                        </div>
                        {active && (
                          <div className="w-5 h-5 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center shrink-0 shadow">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-900/90 flex justify-between items-center">
          <div className="text-xs text-slate-400">
            {t.changesApplied}
          </div>
          <button
            id="apply-wardrobe-btn"
            onClick={onClose}
            className="px-6 py-2.5 bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-sm rounded-xl transition-all shadow-md"
          >
            {t.applyClose}
          </button>
        </div>
      </div>
    </div>
  );
};
