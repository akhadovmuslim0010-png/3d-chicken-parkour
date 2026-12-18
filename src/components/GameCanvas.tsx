import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import { LevelData, GameSettings, ChickenSkin, ChickenHat, ChickenCostume, ChickenNeckwear } from '../types';

export interface GameCanvasHandle {
  setMoveInput: (forward: number, right: number) => void;
  triggerJump: () => void;
  releaseJump: () => void;
  triggerFlap: () => void;
  setSprint: (sprint: boolean) => void;
  cluck: () => void;
  respawn: () => void;
  updateSkin: (skin: ChickenSkin) => void;
  updateHat: (hat: ChickenHat) => void;
  updateCostume: (costume: ChickenCostume) => void;
  updateNeckwear: (neckwear: ChickenNeckwear) => void;
  updateSkinAndHat: (skin: ChickenSkin, hat: ChickenHat) => void;
  updateOutfit: (options: { skin?: ChickenSkin; hat?: ChickenHat; costume?: ChickenCostume; neckwear?: ChickenNeckwear }) => void;
  updateSettings: (settings: Partial<GameSettings>) => void;
  loadLevel: (level: LevelData) => void;
  updateRemotePlayer: (id: string, data: any) => void;
  removeRemotePlayer: (id: string) => void;
  clearRemotePlayers: () => void;
  triggerRemoteCluck: (id: string, pos?: [number, number, number]) => void;
  getLocalPlayerPhysicsState: () => any;
  setPaused: (paused: boolean) => void;
}

interface GameCanvasProps {
  level: LevelData;
  settings: GameSettings;
  onStatsUpdate: (stats: any) => void;
  onVictory: (timeElapsed: number, corns: number, score: number) => void;
  onRespawn: () => void;
}

export const GameCanvas = forwardRef<GameCanvasHandle, GameCanvasProps>(
  ({ level, settings, onStatsUpdate, onVictory, onRespawn }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const engineRef = useRef<GameEngine | null>(null);

    useEffect(() => {
      if (!containerRef.current) return;

      const engine = new GameEngine(containerRef.current, level, settings, {
        onStatsUpdate,
        onVictory,
        onRespawn,
      });

      engineRef.current = engine;

      return () => {
        engine.destroy();
        engineRef.current = null;
      };
    }, []);

    // Expose engine controls to parent
    useImperativeHandle(ref, () => ({
      setMoveInput: (f, r) => engineRef.current?.setMoveInput(f, r),
      triggerJump: () => engineRef.current?.triggerJump(),
      releaseJump: () => engineRef.current?.releaseJump(),
      triggerFlap: () => engineRef.current?.triggerFlap(),
      setSprint: (s) => engineRef.current?.setSprint(s),
      cluck: () => engineRef.current?.cluck(),
      respawn: () => engineRef.current?.spawnFeatherBurst(new (window as any).THREE.Vector3(0, 0, 0), 10),
      updateSkin: (skin) => engineRef.current?.updateSkin(skin),
      updateHat: (hat) => engineRef.current?.updateHat(hat),
      updateCostume: (costume) => engineRef.current?.updateCostume(costume),
      updateNeckwear: (neckwear) => engineRef.current?.updateNeckwear(neckwear),
      updateSkinAndHat: (skin, hat) => engineRef.current?.updateSkinAndHat(skin, hat),
      updateOutfit: (options) => engineRef.current?.updateOutfit(options),
      updateSettings: (st) => engineRef.current?.updateSettings(st as any),
      loadLevel: (lvl) => engineRef.current?.loadLevel(lvl),
      updateRemotePlayer: (id, data) => engineRef.current?.updateRemotePlayer(id, data),
      removeRemotePlayer: (id) => engineRef.current?.removeRemotePlayer(id),
      clearRemotePlayers: () => engineRef.current?.clearRemotePlayers(),
      triggerRemoteCluck: (id, pos) => engineRef.current?.triggerRemoteCluck(id, pos),
      getLocalPlayerPhysicsState: () => engineRef.current?.getLocalPlayerPhysicsState(),
      setPaused: (p) => engineRef.current?.setPaused(p),
    }));

    return (
      <div
        id="three-canvas-container"
        ref={containerRef}
        className="w-full h-full absolute inset-0 overflow-hidden cursor-grab active:cursor-grabbing bg-slate-950"
      />
    );
  }
);
