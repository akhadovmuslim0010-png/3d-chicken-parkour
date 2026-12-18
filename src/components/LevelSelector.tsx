import React from 'react';
import { X, Play, Clock, Sparkles, Trophy } from 'lucide-react';
import { LEVELS } from '../game/levels';
import { LevelData, LanguageCode } from '../types';
import { getTranslation } from '../i18n/translations';
import { getLevelName, getLevelDescription, getLevelDifficulty } from '../i18n/levelTranslations';

interface LevelSelectorProps {
  currentLevelId: string;
  isOpen: boolean;
  language?: LanguageCode;
  onClose: () => void;
  onSelectLevel: (level: LevelData) => void;
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  currentLevelId,
  isOpen,
  language = 'en',
  onClose,
  onSelectLevel,
}) => {
  const t = getTranslation(language as LanguageCode);
  if (!isOpen) return null;

  return (
    <div id="level-selector-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-xl">
              🗺️
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{t.levelSelectTitle} ({LEVELS.length})</h2>
              <p className="text-xs text-slate-400">{t.levelSelectSubtitle}</p>
            </div>
          </div>
          <button
            id="close-levels-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Levels Grid */}
        <div className="p-6 overflow-y-auto space-y-4">
          {LEVELS.map((lvl, idx) => {
            const isSelected = lvl.id === currentLevelId;
            const levelTitle = getLevelName(lvl, language as LanguageCode);
            const levelDesc = getLevelDescription(lvl, language as LanguageCode);
            const levelDiff = getLevelDifficulty(lvl.difficulty, language as LanguageCode);

            const themeGradients: Record<string, string> = {
              farm: 'from-emerald-950/60 via-slate-900 to-amber-950/40 border-emerald-500/30 hover:border-emerald-400',
              sky: 'from-sky-950/60 via-slate-900 to-indigo-950/40 border-sky-500/30 hover:border-sky-400',
              volcano: 'from-rose-950/60 via-slate-900 to-orange-950/40 border-rose-500/30 hover:border-rose-400',
              cyber: 'from-purple-950/60 via-slate-900 to-pink-950/40 border-purple-500/30 hover:border-purple-400',
              ice: 'from-cyan-950/60 via-slate-900 to-blue-950/40 border-cyan-500/30 hover:border-cyan-400',
              desert: 'from-amber-950/60 via-slate-900 to-yellow-950/40 border-amber-500/30 hover:border-amber-400',
              crystalCavern: 'from-indigo-950/60 via-slate-900 to-cyan-950/40 border-indigo-500/30 hover:border-cyan-400',
              space: 'from-violet-950/60 via-slate-900 to-sky-950/40 border-violet-500/30 hover:border-violet-400',
              mysticRuins: 'from-teal-950/60 via-slate-900 to-amber-950/40 border-teal-500/30 hover:border-yellow-400',
              magma: 'from-red-950/60 via-slate-900 to-orange-950/40 border-red-500/30 hover:border-orange-400',
              clockwork: 'from-amber-950/60 via-slate-900 to-stone-900 border-amber-600/30 hover:border-amber-400',
              quantum: 'from-cyan-950/60 via-slate-900 to-blue-950/40 border-cyan-500/30 hover:border-cyan-400',
              solarForge: 'from-orange-950/60 via-slate-900 to-yellow-950/40 border-orange-500/30 hover:border-orange-400',
              toxicJungle: 'from-emerald-950/60 via-slate-900 to-green-950/40 border-emerald-500/30 hover:border-emerald-400',
              hyperdimension: 'from-indigo-950/60 via-slate-900 to-purple-950/40 border-indigo-500/30 hover:border-purple-400',
              stormCitadel: 'from-sky-950/60 via-slate-900 to-slate-900 border-sky-500/30 hover:border-sky-400',
              celestialApex: 'from-yellow-950/60 via-slate-900 to-indigo-950/40 border-yellow-500/40 hover:border-yellow-300',
              cyberMatrix: 'from-emerald-950/70 via-slate-950 to-green-900/50 border-emerald-400/40 hover:border-green-300',
              abyssalVoid: 'from-purple-950/70 via-slate-950 to-indigo-950/60 border-purple-400/40 hover:border-purple-300',
              volcanicInferno: 'from-rose-950/70 via-red-950 to-orange-950/60 border-red-500/40 hover:border-orange-400',
              crystalPrism: 'from-pink-950/70 via-indigo-950 to-cyan-950/60 border-pink-400/40 hover:border-cyan-300',
              steampunkAirship: 'from-amber-950/70 via-stone-900 to-yellow-950/60 border-amber-500/40 hover:border-yellow-400',
              plasmaReactor: 'from-fuchsia-950/70 via-slate-950 to-violet-950/60 border-fuchsia-400/40 hover:border-fuchsia-300',
              nebulaDrift: 'from-teal-950/70 via-slate-950 to-purple-950/60 border-teal-400/40 hover:border-teal-300',
              frostbiteGlacier: 'from-cyan-950/70 via-slate-900 to-sky-950/60 border-cyan-400/40 hover:border-cyan-300',
              gravityInversionLab: 'from-blue-950/70 via-indigo-950 to-violet-950/60 border-blue-400/40 hover:border-indigo-300',
              chronosCathedral: 'from-amber-950/70 via-slate-950 to-yellow-900/60 border-yellow-400/40 hover:border-yellow-200',
              omegaFortress: 'from-red-950/70 via-slate-950 to-slate-900/80 border-red-600/40 hover:border-red-400',
              multiverseSummit: 'from-amber-950/80 via-purple-950/70 to-indigo-950/80 border-amber-300/60 hover:border-yellow-200 shadow-amber-500/10',
              auroraSanctuary: 'from-teal-950/75 via-slate-950 to-cyan-950/60 border-teal-400/40 hover:border-cyan-300',
              cyberpunkSkyline: 'from-pink-950/75 via-slate-950 to-blue-950/60 border-pink-500/40 hover:border-cyan-400',
              ancientAtlantis: 'from-cyan-950/75 via-slate-950 to-blue-950/70 border-cyan-400/40 hover:border-emerald-300',
              solarEclipseCitadel: 'from-amber-950/75 via-stone-950 to-orange-950/70 border-orange-500/40 hover:border-amber-300',
              emeraldDragonLair: 'from-emerald-950/75 via-slate-950 to-teal-950/60 border-emerald-400/40 hover:border-green-300',
              steampunkSkyDocks: 'from-amber-950/75 via-stone-900 to-yellow-950/60 border-amber-500/40 hover:border-amber-300',
              blackHoleEventHorizon: 'from-violet-950/80 via-slate-950 to-purple-950/70 border-purple-500/40 hover:border-purple-300',
              valhallaSkyPalace: 'from-yellow-950/80 via-slate-900 to-amber-950/60 border-yellow-400/50 hover:border-yellow-200',
              quantumSingularityCore: 'from-cyan-950/80 via-slate-950 to-indigo-950/70 border-cyan-400/50 hover:border-blue-300',
              infiniteCosmicGenesis: 'from-pink-950/80 via-purple-950/75 to-indigo-950/80 border-amber-300/70 hover:border-pink-300 shadow-purple-500/20',
              thunderstormBastion: 'from-sky-950/80 via-slate-950 to-indigo-950/70 border-sky-400/50 hover:border-sky-300',
              crystalCaverns: 'from-purple-950/80 via-slate-950 to-fuchsia-950/70 border-purple-400/50 hover:border-fuchsia-300',
              magmaVolcanoCore: 'from-red-950/85 via-orange-950/80 to-stone-950/90 border-red-500/50 hover:border-orange-400',
              neonCyberGrid: 'from-cyan-950/80 via-slate-950 to-pink-950/70 border-cyan-400/50 hover:border-pink-400',
              timeWarpNexus: 'from-amber-950/80 via-yellow-950/70 to-slate-950/80 border-yellow-400/50 hover:border-amber-300',
              phantomNebula: 'from-indigo-950/80 via-purple-950/75 to-slate-950/80 border-indigo-400/50 hover:border-purple-300',
              titanSkyCitadel: 'from-amber-950/80 via-stone-900 to-yellow-950/70 border-amber-400/50 hover:border-yellow-300',
              deepSeaTrench: 'from-blue-950/85 via-cyan-950/80 to-slate-950/90 border-cyan-500/50 hover:border-blue-400',
              infernoSupernova: 'from-orange-950/85 via-red-950/80 to-amber-950/80 border-orange-400/60 hover:border-yellow-300',
              celestialSanctuary: 'from-cyan-950/75 via-blue-950/70 to-indigo-950/80 border-cyan-300/60 hover:border-blue-200 shadow-cyan-500/20',
              hyperionReactor: 'from-pink-950/80 via-purple-950/75 to-slate-950/80 border-pink-400/50 hover:border-rose-300',
              shadowRealmVoid: 'from-zinc-950/90 via-slate-950 to-neutral-950/90 border-zinc-500/40 hover:border-zinc-300',
              solarFlareCrown: 'from-amber-950/85 via-orange-950/80 to-red-950/80 border-amber-400/60 hover:border-yellow-300',
              vortexWormhole: 'from-purple-950/85 via-indigo-950/80 to-violet-950/80 border-purple-400/60 hover:border-violet-300',
              glitchMatrix: 'from-emerald-950/80 via-slate-950 to-red-950/70 border-emerald-400/50 hover:border-green-300',
              dragonHeartForge: 'from-red-950/85 via-amber-950/80 to-stone-950/90 border-red-500/60 hover:border-amber-400',
              celestialOlympus: 'from-slate-900 via-amber-950/60 to-yellow-950/70 border-yellow-300/60 hover:border-yellow-100 shadow-amber-500/20',
              darkMatterDomain: 'from-neutral-950/90 via-purple-950/80 to-zinc-950/90 border-purple-500/50 hover:border-purple-300',
              multiverseOverlord: 'from-purple-950/85 via-pink-950/80 to-cyan-950/80 border-pink-400/60 hover:border-cyan-300 shadow-pink-500/20',
              omegaGenesisEternity: 'from-blue-950/85 via-indigo-950/80 to-purple-950/85 border-sky-300/70 hover:border-indigo-200 shadow-blue-500/30',
              ultimateGodEmperor: 'from-amber-950/90 via-rose-950/85 to-indigo-950/90 border-yellow-300/80 hover:border-amber-200 shadow-yellow-500/40',
            };

            const difficultyColors: Record<string, string> = {
              Asan: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
              Orta: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
              Çətin: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
              Ekstremal: 'bg-red-500/25 text-red-400 border-red-500/40',
              Usta: 'bg-purple-500/25 text-purple-400 border-purple-500/40',
              Sonsuz: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
            };

            return (
              <div
                key={lvl.id}
                onClick={() => {
                  onSelectLevel(lvl);
                  onClose();
                }}
                className={`group relative flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-2xl border bg-gradient-to-r ${
                  themeGradients[lvl.theme] || 'from-slate-900 via-slate-900 to-slate-950 border-slate-800'
                } transition-all duration-200 cursor-pointer hover:shadow-xl hover:scale-[1.01] ${
                  isSelected ? 'ring-2 ring-amber-400 border-amber-400' : ''
                }`}
              >
                <div className="flex items-start gap-4 mb-4 sm:mb-0">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center font-bold text-lg text-amber-400 group-hover:scale-110 transition-transform">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                        {levelTitle}
                      </h3>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${difficultyColors[lvl.difficulty] || 'bg-slate-800 text-slate-300'}`}>
                        {levelDiff}
                      </span>
                    </div>
                    {levelDesc && (
                      <p className="text-xs text-slate-300 mt-1 max-w-md">{levelDesc}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2.5 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" /> ~{lvl.targetTimeSeconds}s
                      </span>
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> {lvl.collectibles.length} 🌽
                      </span>
                      <span className="flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5 text-emerald-400" /> {lvl.checkpoints.length} CP
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95 ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : 'bg-slate-800 group-hover:bg-amber-500 group-hover:text-slate-950 text-slate-200'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{isSelected ? (language === 'tr' ? 'Seçili' : 'Seçilmiş') : (t.playLevel || 'Oyna')}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Modal Footer Tip */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-amber-400">💡</span>
            <span>{language === 'tr' ? 'Havada boşluk tuşuna basılı tutarak kanat çırpıp süzülebilirsiniz!' : language === 'en' ? 'Hold spacebar in the air to flap wings and glide smoothly!' : 'Havada boşluq düyməsini basıb saxlasanız toyuq qanadlarını çırparaq süzəcək!'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

