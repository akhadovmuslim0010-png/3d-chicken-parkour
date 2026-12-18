import React, { useState } from 'react';
import { Play, Users, Map, Palette, Settings, Sparkles, Volume2, ShieldAlert, Award, Globe } from 'lucide-react';
import { GameSettings, LevelData, LanguageCode } from '../types';
import { LEVELS } from '../game/levels';
import { LANGUAGES, getTranslation } from '../i18n/translations';
import { LanguageSelectorModal } from './LanguageSelectorModal';

interface MainMenuProps {
  onStartSolo: () => void;
  onOpenMultiplayer: () => void;
  onOpenLevels: () => void;
  onOpenSettings: () => void;
  onOpenWardrobe: () => void;
  settings: GameSettings;
  onUpdateSettings: (settings: Partial<GameSettings>) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartSolo,
  onOpenMultiplayer,
  onOpenLevels,
  onOpenSettings,
  onOpenWardrobe,
  settings,
  onUpdateSettings,
}) => {
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const t = getTranslation(settings.language);
  const currentLang = LANGUAGES.find((l) => l.code === settings.language) || LANGUAGES[0];

  return (
    <div
      id="main-menu-overlay"
      className="absolute inset-0 z-40 flex flex-col items-center justify-between p-6 md:p-10 pointer-events-auto bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950/90 backdrop-blur-md animate-fade-in select-none overflow-y-auto"
    >
      {/* Top Header Bar */}
      <header className="w-full max-w-5xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl shadow-lg shadow-amber-500/10">
            🐔
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-widest text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                Beta Version
              </span>
            </div>
            <h2 className="text-lg font-black text-white tracking-tight">{t.gameTitle}</h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Language Selector Button with Flag */}
          <button
            id="menu-language-btn"
            onClick={() => setIsLangModalOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-slate-200 hover:text-white transition-all active:scale-95 group drop-shadow"
            title="Change Language"
          >
            <span className="text-xl filter drop-shadow select-none group-hover:scale-110 transition-transform">
              {currentLang.flag}
            </span>
            <span className="text-xs font-bold hidden sm:inline">{currentLang.nativeName}</span>
            <span className="text-[10px] font-mono font-bold text-amber-400 uppercase">
              {currentLang.code}
            </span>
          </button>

          <button
            id="menu-settings-btn"
            onClick={onOpenSettings}
            className="flex items-center gap-2 px-3 py-1.5 text-slate-200 hover:text-white transition-all active:scale-95 drop-shadow group"
          >
            <Settings className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform" />
            <span className="text-sm font-semibold hidden sm:inline">{t.settingsBtn}</span>
          </button>
        </div>
      </header>

      {/* Hero Banner & Title */}
      <div className="flex flex-col items-center text-center my-auto py-6 max-w-3xl">
        <div className="relative mb-4">
          <div className="text-6xl md:text-8xl filter drop-shadow-2xl animate-bounce">
            🐔
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-amber-500/20 rounded-full blur-md" />
        </div>

        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-yellow-200 drop-shadow-lg">
          {t.gameTitle}
        </h1>
        <p className="mt-3 text-base md:text-lg text-slate-300 max-w-xl font-medium leading-relaxed">
          {t.gameSubtitle}
        </p>

        {/* Primary Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg mt-8">
          {/* Solo Mode */}
          <button
            id="start-solo-btn"
            onClick={onStartSolo}
            className="group relative flex items-center justify-center gap-3 py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-lg shadow-xl shadow-amber-500/25 border-2 border-amber-300/40 hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Play className="w-6 h-6 fill-current" />
            <span>{t.soloMode}</span>
          </button>

          {/* Online Multiplayer */}
          <button
            id="start-multiplayer-btn"
            onClick={onOpenMultiplayer}
            className="group relative flex items-center justify-center gap-3 py-4 px-6 rounded-2xl bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 hover:from-cyan-500 hover:to-sky-500 text-white font-black text-lg shadow-xl shadow-sky-500/25 border-2 border-sky-300/40 hover:scale-[1.02] active:scale-95 transition-all"
          >
            <Users className="w-6 h-6" />
            <span>{t.multiplayerMode}</span>
          </button>
        </div>

        {/* Secondary Navigation */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-5">
          <button
            id="menu-levels-btn"
            onClick={onOpenLevels}
            className="flex items-center gap-2 px-3 py-2 text-slate-200 hover:text-amber-300 font-bold text-sm transition-all hover:scale-105 active:scale-95 drop-shadow"
          >
            <Map className="w-4 h-4 text-emerald-400" />
            <span>{t.levelsBtn} ({LEVELS.length})</span>
          </button>

          <button
            id="menu-skins-btn"
            onClick={onOpenWardrobe}
            className="flex items-center gap-2 px-3 py-2 text-slate-200 hover:text-amber-300 font-bold text-sm transition-all hover:scale-105 active:scale-95 drop-shadow"
          >
            <Palette className="w-4 h-4 text-purple-400" />
            <span>{t.wardrobeBtn}</span>
          </button>

          <button
            id="menu-quick-lang-btn"
            onClick={() => setIsLangModalOpen(true)}
            className="flex items-center gap-2 px-3 py-2 text-slate-200 hover:text-sky-300 font-bold text-sm transition-all hover:scale-105 active:scale-95 drop-shadow"
          >
            <Globe className="w-4 h-4 text-sky-400" />
            <span>{currentLang.flag} {currentLang.nativeName}</span>
          </button>
        </div>
      </div>

      {/* 20 Languages Selection Modal */}
      <LanguageSelectorModal
        isOpen={isLangModalOpen}
        currentLanguage={settings.language}
        onSelectLanguage={(lang: LanguageCode) => {
          onUpdateSettings({ language: lang });
          localStorage.setItem('chicken_language', lang);
        }}
        onClose={() => setIsLangModalOpen(false)}
      />
    </div>
  );
};

