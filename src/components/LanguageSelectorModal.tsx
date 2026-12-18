import React from 'react';
import { X, Check } from 'lucide-react';
import { LanguageCode } from '../types';
import { LANGUAGES, LanguageInfo, getTranslation } from '../i18n/translations';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  currentLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  onClose: () => void;
}

export const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  isOpen,
  currentLanguage,
  onSelectLanguage,
  onClose,
}) => {
  const t = getTranslation(currentLanguage);

  if (!isOpen) return null;

  return (
    <div
      id="language-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-fadeIn select-none"
    >
      <div className="bg-slate-900 border border-slate-700/90 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-xl shadow-inner">
              🌐
            </div>
            <div>
              <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                <span>{t.languageSelect}</span>
                <span className="text-xs bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                  20 Languages
                </span>
              </h2>
              <p className="text-xs text-slate-400">{t.selectLanguagePrompt}</p>
            </div>
          </div>
          <button
            id="close-language-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 20 Languages Grid */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {LANGUAGES.map((lang: LanguageInfo) => {
            const isSelected = currentLanguage === lang.code;
            return (
              <button
                key={lang.code}
                id={`lang-btn-${lang.code}`}
                onClick={() => {
                  onSelectLanguage(lang.code);
                  onClose();
                }}
                className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all text-left ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-amber-400/80 text-white shadow-lg shadow-amber-500/10 ring-1 ring-amber-400/50 scale-[1.01]'
                    : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 text-slate-200 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="text-3xl filter drop-shadow-md select-none flex-shrink-0">
                    {lang.flag}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white flex items-center gap-2">
                      <span className="truncate">{lang.nativeName}</span>
                      {isSelected && (
                        <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded-md uppercase">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 truncate">{lang.name}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <span className="text-xs font-mono font-bold text-slate-500 uppercase bg-slate-900/80 px-2 py-0.5 rounded-md border border-slate-700/50">
                    {lang.code}
                  </span>
                  {isSelected ? (
                    <div className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow-md">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border border-slate-600/60" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-900/90 flex justify-between items-center text-xs text-slate-400">
          <div>20 International Languages available</div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl shadow transition-all active:scale-95"
          >
            {t.applyClose}
          </button>
        </div>
      </div>
    </div>
  );
};
