import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Star, Clock, Sparkles, RotateCcw, ArrowRight, Home } from 'lucide-react';
import { LevelData, LanguageCode } from '../types';
import { getTranslation } from '../i18n/translations';
import { getLevelName } from '../i18n/levelTranslations';

interface VictoryModalProps {
  isOpen: boolean;
  level: LevelData;
  timeElapsed: number;
  cornCount: number;
  totalCorn: number;
  score: number;
  language?: LanguageCode;
  onNextLevel: () => void;
  onReplay: () => void;
  onOpenLevels: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  level,
  timeElapsed,
  cornCount,
  totalCorn,
  score,
  language = 'en',
  onNextLevel,
  onReplay,
  onOpenLevels,
}) => {
  const t = getTranslation(language as LanguageCode);

  useEffect(() => {
    if (isOpen) {
      // Fire celebratory confetti!
      const end = Date.now() + 2.5 * 1000;
      const colors = ['#f59e0b', '#10b981', '#38bdf8', '#f43f5e', '#ffffff'];

      (function frame() {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors,
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors,
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      })();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Star rating calculation
  let stars = 1;
  if (timeElapsed <= level.targetTimeSeconds && cornCount >= Math.floor(totalCorn * 0.7)) {
    stars = 3;
  } else if (timeElapsed <= level.targetTimeSeconds * 1.5 || cornCount >= Math.floor(totalCorn * 0.5)) {
    stars = 2;
  }

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms}`;
  };

  return (
    <div id="victory-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-amber-950/40 border border-amber-500/40 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 sm:p-8 text-center flex flex-col items-center">
        {/* Top Trophy Icon */}
        <div className="relative mb-3">
          <div className="w-20 h-20 rounded-3xl bg-amber-500/20 border-2 border-amber-400/50 flex items-center justify-center text-4xl shadow-xl shadow-amber-500/20 animate-bounce">
            🏆
          </div>
          <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-slate-950 font-black text-xs px-2 py-0.5 rounded-full border border-white">
            {t.victoryMsg}
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
          {t.levelCompleted}
        </h2>
        <p className="text-sm text-amber-300 font-semibold mt-1">
          {getLevelName(level, language)}
        </p>

        {/* 3 Stars */}
        <div className="flex items-center justify-center gap-2 my-5">
          {[1, 2, 3].map((starIdx) => {
            const filled = starIdx <= stars;
            return (
              <div
                key={starIdx}
                className={`p-2 rounded-2xl transition-all ${
                  filled
                    ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/40 scale-110'
                    : 'bg-slate-800 text-slate-600 border border-slate-700'
                }`}
              >
                <Star className={`w-7 h-7 ${filled ? 'fill-current' : ''}`} />
              </div>
            );
          })}
        </div>

        {/* Stats Card */}
        <div className="w-full bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 my-2 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400" /> {t.time}:
            </span>
            <span className="font-mono font-bold text-amber-300 text-base">{formatTime(timeElapsed)}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400 flex items-center gap-1.5">
              <span className="text-base">🌽</span> {t.corns}:
            </span>
            <span className="font-bold text-white text-base">
              {cornCount} <span className="text-xs text-slate-400">/ {totalCorn}</span>
            </span>
          </div>

          <div className="h-px bg-slate-700 w-full" />

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-300 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-yellow-400" /> {t.totalScore}:
            </span>
            <span className="font-black text-yellow-400 text-lg">{score} {t.score}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 w-full mt-5">
          <button
            id="victory-replay-btn"
            onClick={onReplay}
            className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.replay}</span>
          </button>

          <button
            id="victory-next-btn"
            onClick={onNextLevel}
            className="py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 transition-all active:scale-95"
          >
            <span>{t.nextLevel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <button
          id="victory-level-select-btn"
          onClick={onOpenLevels}
          className="mt-3 text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors"
        >
          <Home className="w-3.5 h-3.5" /> {t.allLevels}
        </button>
      </div>
    </div>
  );
};

