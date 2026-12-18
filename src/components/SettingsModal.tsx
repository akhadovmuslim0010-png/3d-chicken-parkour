import React, { useState } from 'react';
import { X, Volume2, Eye, Sliders, Globe, Gamepad2, Check, ShieldCheck } from 'lucide-react';
import { GameSettings, LanguageCode } from '../types';
import { LANGUAGES, LanguageInfo, getTranslation } from '../i18n/translations';

interface SettingsModalProps {
  isOpen: boolean;
  settings: GameSettings;
  onClose: () => void;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onUpdateSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'audio' | 'graphics' | 'controls' | 'language'>('audio');
  const t = getTranslation(settings.language);

  if (!isOpen) return null;

  return (
    <div id="settings-modal" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-xl shadow-inner">
              ⚙️
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">{t.settingsBtn}</h2>
              <p className="text-xs text-slate-400">Audio, Graphics, Camera & Languages</p>
            </div>
          </div>
          <button
            id="close-settings-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 p-2 bg-slate-950/70 border-b border-slate-800 gap-1.5 text-xs font-bold">
          <button
            id="settings-tab-audio"
            onClick={() => setActiveTab('audio')}
            className={`py-2.5 px-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'audio'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-1 ring-amber-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Volume2 className="w-4 h-4" /> <span className="truncate">Audio & SFX</span>
          </button>
          <button
            id="settings-tab-graphics"
            onClick={() => setActiveTab('graphics')}
            className={`py-2.5 px-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'graphics'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-1 ring-amber-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Eye className="w-4 h-4" /> <span className="truncate">Graphics</span>
          </button>
          <button
            id="settings-tab-controls"
            onClick={() => setActiveTab('controls')}
            className={`py-2.5 px-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'controls'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-1 ring-amber-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Gamepad2 className="w-4 h-4" /> <span className="truncate">Controls</span>
          </button>
          <button
            id="settings-tab-language"
            onClick={() => setActiveTab('language')}
            className={`py-2.5 px-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'language'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-1 ring-amber-400'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Globe className="w-4 h-4 text-sky-400" /> <span className="truncate">Language</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto max-h-[64vh] space-y-4 flex-1">
          {/* 1. AUDIO TAB */}
          {activeTab === 'audio' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 mb-3">
                  <Volume2 className="w-4 h-4" /> {t.soundEffects} & {t.music}
                </label>
                <div className="space-y-3">
                  {/* Sound Effects */}
                  <div className="flex items-center justify-between p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-xl">
                        🔊
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{t.soundEffects}</div>
                        <div className="text-xs text-slate-400">{t.soundEffectsDesc}</div>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.soundEnabled}
                        onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                    </label>
                  </div>

                  {/* Background Music */}
                  <div className="flex items-center justify-between p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xl">
                        🎵
                      </div>
                      <div>
                        <div className="text-sm font-bold text-white">{t.music}</div>
                        <div className="text-xs text-slate-400">{t.musicDesc}</div>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.musicEnabled}
                        onChange={(e) => onUpdateSettings({ musicEnabled: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                  </div>

                  {/* Volume Slider */}
                  <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold text-white">Master Audio Volume</span>
                      <span className="text-amber-400 font-mono font-bold">{Math.round((settings.volume ?? 0.8) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={settings.volume ?? 0.8}
                      onChange={(e) => onUpdateSettings({ volume: parseFloat(e.target.value) })}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. GRAPHICS TAB */}
          {activeTab === 'graphics' && (
            <div className="space-y-4">
              <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 mb-3">
                <Eye className="w-4 h-4" /> 3D Rendering & Visuals
              </label>

              <div className="space-y-3">
                {/* 3D Shadows */}
                <div className="flex items-center justify-between p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center text-xl">
                      ☀️
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{t.shadows}</div>
                      <div className="text-xs text-slate-400">{t.shadowsDesc}</div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.shadows}
                      onChange={(e) => onUpdateSettings({ shadows: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                  </label>
                </div>

                {/* High Quality Anti-Aliasing */}
                <div className="flex items-center justify-between p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xl">
                      ✨
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">60 FPS Ultra Smoothing</div>
                      <div className="text-xs text-slate-400">High-resolution particle physics & anti-aliasing</div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.highQuality ?? true}
                      onChange={(e) => onUpdateSettings({ highQuality: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* 3. CONTROLS TAB */}
          {activeTab === 'controls' && (
            <div className="space-y-4">
              <label className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2 mb-3">
                <Gamepad2 className="w-4 h-4" /> Camera & Controls
              </label>

              {/* Camera Sensitivity Slider */}
              <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-white">{t.cameraSensitivity}</span>
                  <span className="text-amber-400 font-mono font-bold">{settings.cameraSensitivity}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.5"
                  step="0.1"
                  value={settings.cameraSensitivity}
                  onChange={(e) => onUpdateSettings({ cameraSensitivity: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Controls Cheatsheet */}
              <div className="p-4 bg-slate-950/70 rounded-2xl border border-slate-800 space-y-2.5">
                <div className="text-xs font-bold text-slate-400 uppercase">{t.controlsTitle}</div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">{t.controlsMove}:</span>
                    <span className="font-mono font-bold text-amber-300">W / A / S / D</span>
                  </div>
                  <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">{t.controlsJump}:</span>
                    <span className="font-mono font-bold text-amber-300">Spacebar</span>
                  </div>
                  <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">{t.controlsSprint}:</span>
                    <span className="font-mono font-bold text-amber-300">Shift</span>
                  </div>
                  <div className="p-2.5 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">{t.controlsCluck}:</span>
                    <span className="font-mono font-bold text-amber-300">E / Q</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4. LANGUAGE TAB */}
          {activeTab === 'language' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <Globe className="w-4 h-4 text-sky-400" /> {t.languageSelect} (20 Languages)
                </span>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg">
                  {LANGUAGES.find((l) => l.code === settings.language)?.flag}{' '}
                  {LANGUAGES.find((l) => l.code === settings.language)?.nativeName}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[46vh] overflow-y-auto pr-1">
                {LANGUAGES.map((lang: LanguageInfo) => {
                  const isSelected = settings.language === lang.code;
                  return (
                    <button
                      key={lang.code}
                      id={`settings-lang-${lang.code}`}
                      onClick={() => {
                        onUpdateSettings({ language: lang.code });
                        localStorage.setItem('chicken_language', lang.code);
                      }}
                      className={`flex items-center justify-between p-3 rounded-2xl border transition-all text-left ${
                        isSelected
                          ? 'bg-gradient-to-r from-amber-500/25 to-orange-500/25 border-amber-400 text-white shadow-md ring-1 ring-amber-400/60'
                          : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 text-slate-300 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-2xl filter drop-shadow flex-shrink-0 select-none">
                          {lang.flag}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white flex items-center gap-1.5">
                            <span className="truncate">{lang.nativeName}</span>
                            {isSelected && (
                              <span className="text-[9px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.2 rounded uppercase">
                                ✓
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">{lang.name}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                        <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-700">
                          {lang.code.toUpperCase()}
                        </span>
                        {isSelected ? (
                          <div className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border border-slate-600/60" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-900/90 flex justify-between items-center">
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{t.changesApplied}</span>
          </div>
          <button
            id="apply-settings-btn"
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
