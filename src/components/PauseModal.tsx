import React from 'react';
import { Play, Palette, Settings as SettingsIcon, Home, RotateCcw, Map, Sparkles } from 'lucide-react';
import { GameSettings, LevelData } from '../types';
import { getTranslation } from '../i18n/translations';
import { getLevelName } from '../i18n/levelTranslations';
import { sounds } from '../audio/soundEffects';

interface PauseModalProps {
  isOpen: boolean;
  level: LevelData;
  settings: GameSettings;
  score: number;
  cornCount: number;
  totalCorn: number;
  deaths: number;
  timeElapsed: number;
  onResume: () => void;
  onOpenWardrobe: () => void;
  onOpenSettings: () => void;
  onOpenLevels: () => void;
  onRestartLevel: () => void;
  onMainMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  isOpen,
  level,
  settings,
  score,
  cornCount,
  totalCorn,
  deaths,
  timeElapsed,
  onResume,
  onOpenWardrobe,
  onOpenSettings,
  onOpenLevels,
  onRestartLevel,
  onMainMenu,
}) => {
  const t = getTranslation(settings.language);

  if (!isOpen) return null;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms}`;
  };

  return (
    <div
      id="pause-menu-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn select-none"
    >
      <div
        id="pause-menu-card"
        className="w-full max-w-md bg-slate-900 border border-slate-700/90 rounded-3xl p-6 sm:p-7 shadow-2xl flex flex-col gap-5 relative overflow-hidden"
      >
        {/* Decorative Glow Background */}
        <div className="absolute -top-16 -left-16 w-36 h-36 bg-amber-500/15 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-sky-500/15 rounded-full blur-2xl pointer-events-none" />

        {/* Header with Title & Current Level badge */}
        <div className="flex flex-col items-center text-center gap-1.5 border-b border-slate-800 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-2xl mb-1 shadow-inner">
            ⏸️
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {settings.language === 'tr' ? 'OYUN DURAKLATILDI' : 'OYUN DAYANDIRILDI'}
          </h2>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-amber-300">
              {getLevelName(level, settings.language)}
            </span>
            <span className="text-xs text-slate-400 font-mono font-medium">
              ⏱️ {formatTime(timeElapsed)}
            </span>
          </div>
        </div>

        {/* Current Run Quick Stats */}
        <div className="grid grid-cols-3 gap-2 bg-slate-950/60 border border-slate-800 rounded-2xl p-2.5 text-center">
          <div className="flex flex-col">
            <span className="text-[11px] text-slate-400 font-medium">🌽 {t.corns}</span>
            <span className="text-sm font-bold text-amber-400 font-mono">
              {cornCount}/{totalCorn}
            </span>
          </div>
          <div className="flex flex-col border-x border-slate-800">
            <span className="text-[11px] text-slate-400 font-medium">✨ {t.score}</span>
            <span className="text-sm font-bold text-yellow-300 font-mono">{score}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] text-slate-400 font-medium">💀 {t.falls}</span>
            <span className="text-sm font-bold text-rose-400 font-mono">{deaths}</span>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-col gap-2.5">
          {/* 1. Resume Gameplay */}
          <button
            id="pause-resume-btn"
            onClick={() => {
              sounds.playClick();
              onResume();
            }}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-base flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 active:scale-[0.98] transition-all"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            <span>{settings.language === 'tr' ? 'Oyuna Devam Et' : 'Oyuna Davam Et'}</span>
          </button>

          {/* 2. Wardrobe & Skin Selection */}
          <button
            id="pause-wardrobe-btn"
            onClick={() => {
              sounds.playClick();
              onOpenWardrobe();
            }}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-purple-900/60 to-indigo-900/60 hover:from-purple-800/80 hover:to-indigo-800/80 text-white font-bold text-sm flex items-center justify-between border border-purple-500/40 active:scale-[0.98] transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/30 flex items-center justify-center text-base">
                <Palette className="w-4 h-4 text-purple-300" />
              </div>
              <span className="text-left font-bold">
                {settings.language === 'tr' ? 'Skin & Kostüm Seçimi' : 'Skin & Kostyum Seçimi'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-purple-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.wardrobeBtn}</span>
            </div>
          </button>

          {/* 3. Settings (Audio, Quality, Language) */}
          <button
            id="pause-settings-btn"
            onClick={() => {
              sounds.playClick();
              onOpenSettings();
            }}
            className="w-full py-3 px-4 rounded-2xl bg-slate-800/80 hover:bg-slate-750 text-slate-200 hover:text-white font-bold text-sm flex items-center justify-between border border-slate-700 active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-slate-700/80 flex items-center justify-center">
                <SettingsIcon className="w-4 h-4 text-slate-300" />
              </div>
              <span>{t.settingsBtn}</span>
            </div>
            <span className="text-xs text-slate-400 font-normal">SFX, Musiqi, Dil</span>
          </button>

          {/* Secondary Action Grid: Levels & Restart */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              id="pause-levels-btn"
              onClick={() => {
                sounds.playClick();
                onOpenLevels();
              }}
              className="py-2.5 px-3 rounded-2xl bg-slate-800/60 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs flex items-center justify-center gap-2 border border-slate-700/70 active:scale-95 transition-all"
            >
              <Map className="w-4 h-4 text-sky-400" />
              <span>{t.levelsBtn}</span>
            </button>

            <button
              id="pause-restart-btn"
              onClick={() => {
                sounds.playClick();
                onRestartLevel();
              }}
              className="py-2.5 px-3 rounded-2xl bg-slate-800/60 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs flex items-center justify-center gap-2 border border-slate-700/70 active:scale-95 transition-all"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <span>{t.respawnBtn}</span>
            </button>
          </div>

          {/* 4. Main Menu Button */}
          <button
            id="pause-mainmenu-btn"
            onClick={() => {
              sounds.playClick();
              onMainMenu();
            }}
            className="w-full py-2.5 px-4 mt-1 rounded-2xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 hover:text-rose-100 font-semibold text-xs flex items-center justify-center gap-2 border border-rose-900/50 active:scale-95 transition-all"
          >
            <Home className="w-4 h-4" />
            <span>{t.menuBtn}</span>
          </button>
        </div>

        {/* Footer Shortcut Tip */}
        <div className="text-center text-[11px] text-slate-500 border-t border-slate-800/80 pt-2">
          <span>ESC və ya P düyməsi ilə davam edin</span>
        </div>
      </div>
    </div>
  );
};
