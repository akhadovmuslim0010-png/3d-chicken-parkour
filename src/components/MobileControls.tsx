import React, { useState, useRef, useEffect } from 'react';
import { Feather, Flame } from 'lucide-react';

interface MobileControlsProps {
  onMove: (forward: number, right: number) => void;
  onJumpStart: () => void;
  onJumpEnd: () => void;
  onSprintToggle: (sprint: boolean) => void;
  onCluck: () => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onMove,
  onJumpStart,
  onJumpEnd,
  onSprintToggle,
  onCluck,
}) => {
  const [sprintActive, setSprintActive] = useState(false);
  const joystickRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const touchIdRef = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const maxRadius = 45;

  const handleTouchStart = (e: React.TouchEvent) => {
    if (touchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    touchIdRef.current = touch.identifier;

    if (joystickRef.current) {
      const rect = joystickRef.current.getBoundingClientRect();
      originRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchIdRef.current) {
        const dx = touch.clientX - originRef.current.x;
        const dy = touch.clientY - originRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const clampedDist = Math.min(dist, maxRadius);
        const angle = Math.atan2(dy, dx);

        const stickX = Math.cos(angle) * clampedDist;
        const stickY = Math.sin(angle) * clampedDist;

        if (stickRef.current) {
          stickRef.current.style.transform = `translate(${stickX}px, ${stickY}px)`;
        }

        // Forward is negative dy (upwards), Right is positive dx
        const normDist = clampedDist / maxRadius;
        const forward = -Math.sin(angle) * normDist;
        const right = Math.cos(angle) * normDist;

        onMove(forward, right);
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchIdRef.current) {
        touchIdRef.current = null;
        if (stickRef.current) {
          stickRef.current.style.transform = 'translate(0px, 0px)';
        }
        onMove(0, 0);
      }
    }
  };

  const handleSprintClick = () => {
    const next = !sprintActive;
    setSprintActive(next);
    onSprintToggle(next);
  };

  return (
    <div id="mobile-touch-controls" className="md:hidden absolute inset-x-0 bottom-6 px-6 pointer-events-none flex items-end justify-between z-30 select-none">
      {/* Virtual D-Pad / Joystick on Left */}
      <div
        id="virtual-joystick-base"
        ref={joystickRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="w-28 h-28 rounded-full bg-slate-900/60 backdrop-blur-md border-2 border-slate-600/50 flex items-center justify-center pointer-events-auto relative shadow-2xl active:border-amber-500/60"
      >
        <div
          ref={stickRef}
          className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 border border-white/60 shadow-lg flex items-center justify-center text-slate-950 font-black text-xs"
        >
          🕹️
        </div>
      </div>

      {/* Action Buttons on Right (Jump/Flap & Sprint) */}
      <div id="mobile-action-buttons" className="flex flex-col items-end gap-3 pointer-events-auto">
        {/* Sprint Toggle */}
        <button
          id="mobile-sprint-btn"
          onClick={handleSprintClick}
          className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xs shadow-xl backdrop-blur-md border transition-all active:scale-90 ${
            sprintActive
              ? 'bg-rose-500 text-white border-rose-300 shadow-rose-500/40'
              : 'bg-slate-900/70 text-slate-300 border-slate-700'
          }`}
        >
          <Flame className="w-6 h-6" />
        </button>

        {/* Big Jump / Flap Wing Button */}
        <button
          id="mobile-jump-flap-btn"
          onTouchStart={(e) => {
            e.preventDefault();
            onJumpStart();
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            onJumpEnd();
          }}
          className="w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 text-slate-950 font-black text-xs border-2 border-white/80 shadow-2xl flex flex-col items-center justify-center active:scale-90 transition-all shadow-amber-500/30"
        >
          <Feather className="w-7 h-7 mb-0.5" />
          <span className="text-[10px] uppercase font-bold tracking-tight">TULLAN</span>
        </button>
      </div>
    </div>
  );
};
