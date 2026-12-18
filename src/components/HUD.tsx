import React from 'react';
import { RotateCcw, Pause, Users, LogOut } from 'lucide-react';
import { LevelData, GameSettings } from '../types';
import { getTranslation } from '../i18n/translations';

interface HUDProps {
  level: LevelData;
  cornCount: number;
  totalCorn: number;
  score: number;
  deaths: number;
  flapsRemaining: number;
  maxFlaps: number;
  timeElapsed: number;
  isGrounded: boolean;
  isFlapping: boolean;
  isSprinting: boolean;
  settings: GameSettings;
  isMultiplayer?: boolean;
  playerCount?: number;
  onLeaveMultiplayer?: () => void;
  onCluck: () => void;
  onRespawn: () => void;
  onPause: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  level: _level,
  cornCount,
  totalCorn,
  score: _score,
  deaths,
  flapsRemaining,
  maxFlaps,
  timeElapsed,
  isGrounded: _isGrounded,
  isFlapping: _isFlapping,
  isSprinting,
  settings,
  isMultiplayer,
  playerCount,
  onLeaveMultiplayer,
  onCluck,
  onRespawn,
  onPause,
}) => {
  const t = getTranslation(settings.language);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms}`;
  };

  return (
    <div id="game-hud-container" className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 sm:p-6 select-none font-sans">
      {/* Top Header Bar */}
      <div id="hud-top-bar" className="flex items-start justify-between w-full">
        {/* Level Stats & Timer */}
        <div id="hud-level-info" className="flex flex-col gap-2">
          {/* Stopwatch & Stats */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 pointer-events-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              <span className="text-xs text-slate-100 font-bold">⏱️ {t.time}:</span>
              <span className="text-base font-mono font-black text-amber-300">{formatTime(timeElapsed)}</span>
            </div>

            <div className="flex items-center gap-1 pointer-events-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              <span className="text-base">💀</span>
              <span className="text-base font-black text-rose-400">{deaths}</span>
            </div>

            {isMultiplayer && (playerCount ?? 0) > 0 && (
              <div className="flex items-center gap-1.5 pointer-events-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                <Users className="w-4 h-4 text-sky-400" />
                <span className="text-base font-black text-sky-400">{playerCount}</span>
                {onLeaveMultiplayer && (
                  <button
                    onClick={onLeaveMultiplayer}
                    title="Otaqdan çıx"
                    className="ml-1 p-1 rounded-md text-rose-300 hover:text-rose-100 transition-colors drop-shadow"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Collectibles & Top Right Controls (Corn Count + Pause Button) */}
        <div id="hud-right-panel" className="flex items-center gap-3">
          <div className="flex items-center gap-2 pointer-events-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            <div className="flex items-center gap-1.5 text-amber-400 font-black text-xl">
              <span className="text-2xl">🌽</span>
              <span>
                {cornCount} <span className="text-white/80 text-sm font-semibold">/ {totalCorn}</span>
              </span>
            </div>
          </div>

          <button
            id="hud-pause-btn"
            onClick={onPause}
            className="px-3.5 py-2 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 hover:text-amber-200 border border-amber-400/50 backdrop-blur-md transition-all active:scale-95 shadow-xl pointer-events-auto flex items-center justify-center gap-1.5 text-xs font-bold"
            title={t.pause || 'Pauza'}
          >
            <Pause className="w-4 h-4 fill-amber-400" />
            <span className="font-bold">{settings.language === 'tr' ? 'Duraklat' : 'Pauza'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Controls Guide & Flaps Status & Quick Triggers */}
      <div id="hud-bottom-bar" className="flex flex-col sm:flex-row items-center sm:items-end justify-between w-full gap-3">
        {/* Desktop Keyboard & Mouse Controls Legend */}
        <div id="hud-keyboard-legend" className="hidden lg:flex flex-col gap-1.5 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl p-3 text-xs text-slate-300 shadow-xl pointer-events-auto">
          <div className="font-semibold text-amber-400 text-xs mb-0.5">{t.controlsTitle}</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
            <div className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-600 rounded text-amber-300 font-mono">W A S D</kbd>
              <span>{t.controlsMove}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-600 rounded text-amber-300 font-mono">SPACE</kbd>
              <span>{t.controlsJump}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd
                className={`px-1.5 py-0.5 border rounded text-xs font-mono transition-all ${
                  isSprinting
                    ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold shadow-md shadow-amber-500/30'
                    : 'bg-slate-800 border-slate-600 text-amber-300'
                }`}
              >
                SHIFT
              </kbd>
              <span>{t.controlsSprint}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-600 rounded text-amber-300 font-mono">C</kbd>
              <span>{t.controlsCluck}</span>
            </div>
          </div>
        </div>

        {/* Bottom Center Flight Flaps & Stamina Indicator */}
        <div id="hud-bottom-flaps" className="flex items-center gap-2 pointer-events-auto">
          {Array.from({ length: maxFlaps }).map((_, idx) => {
            const active = idx < flapsRemaining;
            return (
              <div
                key={idx}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 text-sm ${
                  active
                    ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 font-bold shadow-lg shadow-amber-500/30 scale-100 ring-2 ring-amber-300/60'
                    : 'bg-slate-900/60 backdrop-blur-sm text-slate-600 border border-slate-700/60 scale-90 opacity-40'
                }`}
              >
                🪶
              </div>
            );
          })}
        </div>

        {/* Fun Action Buttons (Cluck & Respawn) */}
        <div id="hud-fun-actions" className="flex items-center gap-2 pointer-events-auto">
          <button
            id="cluck-action-btn"
            onClick={onCluck}
            className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 active:scale-95 text-slate-950 font-bold px-4 py-2.5 rounded-2xl shadow-lg shadow-amber-500/20 border border-amber-300/40 transition-all text-sm"
          >
            <span className="text-lg">📢</span>
            <span>{t.cluckBtn} (C)</span>
          </button>

          <button
            id="respawn-action-btn"
            onClick={onRespawn}
            className="flex items-center gap-1.5 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white active:scale-95 font-medium px-3.5 py-2.5 rounded-2xl border border-slate-700 backdrop-blur-md transition-all text-xs"
            title={t.respawnBtn}
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">{t.respawnBtn} (R)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
