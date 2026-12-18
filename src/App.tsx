import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GameCanvas, GameCanvasHandle } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { MobileControls } from './components/MobileControls';
import { LevelSelector } from './components/LevelSelector';
import { SettingsModal } from './components/SettingsModal';
import { WardrobeModal } from './components/WardrobeModal';
import { VictoryModal } from './components/VictoryModal';
import { PauseModal } from './components/PauseModal';
import { MainMenu } from './components/MainMenu';
import { MultiplayerLobby } from './components/MultiplayerLobby';
import { MultiplayerOverlay } from './components/MultiplayerOverlay';
import { useMultiplayer } from './hooks/useMultiplayer';
import { LEVELS } from './game/levels';
import { LevelData, GameSettings, AppScreen } from './types';
import { sounds } from './audio/soundEffects';

export default function App() {
  const [appScreen, setAppScreen] = useState<AppScreen>('menu');
  const [isMultiplayer, setIsMultiplayer] = useState(false);
  const [isLobbyOpen, setIsLobbyOpen] = useState(false);

  const [currentLevel, setCurrentLevel] = useState<LevelData>(LEVELS[0]);
  const [settings, setSettings] = useState<GameSettings>({
    soundEnabled: true,
    musicEnabled: true,
    volume: 0.8,
    cameraSensitivity: 1.0,
    shadows: true,
    highQuality: true,
    cameraMode: 'follow',
    skin: (localStorage.getItem('chicken_skin') as any) || 'golden',
    hat: (localStorage.getItem('chicken_hat') as any) || 'none',
    costume: (localStorage.getItem('chicken_costume') as any) || 'none',
    neckwear: (localStorage.getItem('chicken_neckwear') as any) || 'none',
    language: (() => {
      const saved = localStorage.getItem('chicken_language');
      if (saved && saved !== 'az') return saved as any;
      return 'en';
    })(),
  });

  const [stats, setStats] = useState({
    cornCount: 0,
    totalCorn: LEVELS[0].collectibles.length,
    score: 0,
    deaths: 0,
    flapsRemaining: 4,
    maxFlaps: 4,
    timeElapsed: 0,
    speed: 0,
    isGrounded: true,
    isFlapping: false,
    isSprinting: false,
  });

  const [isVictoryOpen, setIsVictoryOpen] = useState(false);
  const [victoryData, setVictoryData] = useState({ timeElapsed: 0, corns: 0, score: 0 });
  const [isLevelsOpen, setIsLevelsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isWardrobeOpen, setIsWardrobeOpen] = useState(false);
  const [isPauseOpen, setIsPauseOpen] = useState(false);

  const canvasRef = useRef<GameCanvasHandle>(null);

  // Multiplayer Hook
  const {
    isConnected,
    currentRoomId,
    currentRoomName,
    selfPlayerId,
    selfPlayerName,
    remotePlayers,
    chatMessages,
    peerNetworkList,
    p2pStats,
    joinRoom,
    leaveRoom,
    sendCluck: sendMultiplayerCluck,
    sendChatMessage,
    updateLocalOutfit,
    changeLevel,
  } = useMultiplayer({
    canvasRef,
  });

  const handleStatsUpdate = (newStats: any) => {
    setStats((prev) => ({ ...prev, ...newStats }));
  };

  const handleVictory = (timeElapsed: number, corns: number, score: number) => {
    setVictoryData({ timeElapsed, corns, score });
    setIsVictoryOpen(true);
  };

  const handleRespawn = () => {
    // Handled in engine
  };

  const handleSelectLevel = (level: LevelData) => {
    setCurrentLevel(level);
    setIsVictoryOpen(false);
    setIsLevelsOpen(false);
    setIsPauseOpen(false);
    canvasRef.current?.setPaused(false);
    canvasRef.current?.loadLevel(level);

    if (isMultiplayer && isConnected) {
      changeLevel(level.id);
    }
  };

  const handleNextLevel = () => {
    const currentIndex = LEVELS.findIndex((l) => l.id === currentLevel.id);
    const nextIndex = (currentIndex + 1) % LEVELS.length;
    handleSelectLevel(LEVELS[nextIndex]);
  };

  const handleReplay = () => {
    canvasRef.current?.loadLevel(currentLevel);
    setIsVictoryOpen(false);
  };

  const handleUpdateSettings = (newSettings: Partial<GameSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    if (newSettings.skin) {
      localStorage.setItem('chicken_skin', newSettings.skin);
    }
    if (newSettings.hat !== undefined) {
      localStorage.setItem('chicken_hat', newSettings.hat);
    }
    if (newSettings.costume !== undefined) {
      localStorage.setItem('chicken_costume', newSettings.costume);
    }
    if (newSettings.neckwear !== undefined) {
      localStorage.setItem('chicken_neckwear', newSettings.neckwear);
    }
    if (newSettings.language !== undefined) {
      localStorage.setItem('chicken_language', newSettings.language);
    }
    canvasRef.current?.updateSettings(updated);

    // If outfit changed while in online multiplayer, broadcast the updated skin/hat/costume/neckwear to all peers
    if (
      newSettings.skin !== undefined ||
      newSettings.hat !== undefined ||
      newSettings.costume !== undefined ||
      newSettings.neckwear !== undefined
    ) {
      if (isMultiplayer && isConnected) {
        updateLocalOutfit({
          skin: updated.skin,
          hat: updated.hat,
          costume: updated.costume,
          neckwear: updated.neckwear,
        });
      }
    }
  };

  const handleToggleSound = () => {
    const next = !settings.soundEnabled;
    handleUpdateSettings({ soundEnabled: next });
    sounds.setSoundEnabled(next);
  };

  const handleToggleMusic = () => {
    const next = !settings.musicEnabled;
    handleUpdateSettings({ musicEnabled: next });
    sounds.setMusicEnabled(next);
  };

  // Start Solo Mode
  const handleStartSolo = () => {
    if (isMultiplayer) {
      leaveRoom();
      setIsMultiplayer(false);
    }
    setIsPauseOpen(false);
    canvasRef.current?.setPaused(false);
    setAppScreen('playing');
  };

  // Pause Controls
  const handleTogglePause = () => {
    setIsPauseOpen((prev) => {
      const next = !prev;
      canvasRef.current?.setPaused(next);
      return next;
    });
  };

  const handleResumeGame = () => {
    setIsPauseOpen(false);
    canvasRef.current?.setPaused(false);
  };

  // Join Online Room
  const handleJoinMultiplayerRoom = (options: {
    roomId: string;
    roomName: string;
    playerName: string;
    skin: any;
    hat?: any;
    costume?: any;
    neckwear?: any;
    levelId: string;
  }) => {
    const targetLvl = LEVELS.find((l) => l.id === options.levelId) || LEVELS[0];
    setCurrentLevel(targetLvl);
    canvasRef.current?.loadLevel(targetLvl);
    if (options.skin || options.hat || options.costume || options.neckwear) {
      handleUpdateSettings({
        skin: options.skin || settings.skin,
        hat: options.hat || settings.hat,
        costume: options.costume || settings.costume,
        neckwear: options.neckwear || settings.neckwear,
      });
    }

    joinRoom(options);
    setIsMultiplayer(true);
    setIsLobbyOpen(false);
    setIsPauseOpen(false);
    canvasRef.current?.setPaused(false);
    setAppScreen('playing');
  };

  // Leave Online Room and return to Menu
  const handleLeaveOnlineAndReturnMenu = () => {
    leaveRoom();
    setIsMultiplayer(false);
    setIsPauseOpen(false);
    canvasRef.current?.setPaused(false);
    setAppScreen('menu');
  };

  const handleCluck = () => {
    canvasRef.current?.cluck();
    if (isMultiplayer && isConnected) {
      sendMultiplayerCluck();
    }
  };

  // Open multiplayer lobby automatically when visiting via an invite link (#room=... or #p2p=...)
  useEffect(() => {
    const hash = window.location.hash;
    if (/#(?:p2p|room)=[a-zA-Z0-9-_]+/.test(hash)) {
      setIsLobbyOpen(true);
    }
  }, []);

  // Keyboard shortcut to Pause or return with Escape key / P key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'KeyP') {
        if (isLevelsOpen) {
          setIsLevelsOpen(false);
          if (appScreen === 'playing') setIsPauseOpen(true);
        } else if (isSettingsOpen) {
          setIsSettingsOpen(false);
          if (appScreen === 'playing') setIsPauseOpen(true);
        } else if (isWardrobeOpen) {
          setIsWardrobeOpen(false);
          if (appScreen === 'playing') setIsPauseOpen(true);
        } else if (isLobbyOpen) {
          setIsLobbyOpen(false);
        } else if (isVictoryOpen) {
          setIsVictoryOpen(false);
        } else if (appScreen === 'playing') {
          handleTogglePause();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appScreen, isLevelsOpen, isSettingsOpen, isWardrobeOpen, isLobbyOpen, isVictoryOpen, isMultiplayer]);

  return (
    <div id="chicken-parkour-app" className="relative w-screen h-screen overflow-hidden bg-slate-950 select-none">
      {/* 3D WebGL Canvas Background / Gameplay */}
      <GameCanvas
        ref={canvasRef}
        level={currentLevel}
        settings={settings}
        onStatsUpdate={handleStatsUpdate}
        onVictory={handleVictory}
        onRespawn={handleRespawn}
      />

      {/* 1. Main Menu Screen */}
      {appScreen === 'menu' && (
        <MainMenu
          onStartSolo={handleStartSolo}
          onOpenMultiplayer={() => setIsLobbyOpen(true)}
          onOpenLevels={() => setIsLevelsOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenWardrobe={() => setIsWardrobeOpen(true)}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
        />
      )}

      {/* 2. In-Game HUD (Only shown when playing) */}
      {appScreen === 'playing' && (
        <>
          <HUD
            level={currentLevel}
            cornCount={stats.cornCount}
            totalCorn={stats.totalCorn}
            score={stats.score}
            deaths={stats.deaths}
            flapsRemaining={stats.flapsRemaining}
            maxFlaps={stats.maxFlaps}
            timeElapsed={stats.timeElapsed}
            isGrounded={stats.isGrounded}
            isFlapping={stats.isFlapping}
            isSprinting={stats.isSprinting}
            settings={settings}
            isMultiplayer={isMultiplayer && isConnected}
            playerCount={remotePlayers.length + 1}
            onLeaveMultiplayer={handleLeaveOnlineAndReturnMenu}
            onCluck={handleCluck}
            onRespawn={() => canvasRef.current?.loadLevel(currentLevel)}
            onPause={handleTogglePause}
          />

          {/* Multiplayer HUD Overlay (Standings, Room, Chat, P2P Network) */}
          {isMultiplayer && isConnected && currentRoomId && (
            <MultiplayerOverlay
              roomId={currentRoomId}
              roomName={currentRoomName}
              selfPlayer={{
                id: selfPlayerId,
                name: selfPlayerName || 'Sən',
                score: stats.score,
                corns: stats.cornCount,
                isFinished: isVictoryOpen,
              }}
              remotePlayers={remotePlayers}
              chatMessages={chatMessages}
              p2pStats={p2pStats}
              peerNetworkList={peerNetworkList}
              onSendMessage={sendChatMessage}
              onCluck={handleCluck}
              onLeaveRoom={handleLeaveOnlineAndReturnMenu}
            />
          )}

          {/* Mobile Virtual Touch Controls */}
          <MobileControls
            onMove={(f, r) => canvasRef.current?.setMoveInput(f, r)}
            onJumpStart={() => canvasRef.current?.triggerJump()}
            onJumpEnd={() => canvasRef.current?.releaseJump()}
            onSprintToggle={(s) => canvasRef.current?.setSprint(s)}
            onCluck={handleCluck}
          />
        </>
      )}

      {/* Multiplayer Lobby Modal */}
      <MultiplayerLobby
        isOpen={isLobbyOpen}
        language={settings.language}
        onClose={() => setIsLobbyOpen(false)}
        onJoinRoom={handleJoinMultiplayerRoom}
      />

      {/* Level Selector Modal */}
      <LevelSelector
        currentLevelId={currentLevel.id}
        isOpen={isLevelsOpen}
        language={settings.language}
        onClose={() => {
          setIsLevelsOpen(false);
          if (appScreen === 'playing') {
            setIsPauseOpen(true);
          }
        }}
        onSelectLevel={handleSelectLevel}
      />

      {/* Settings Modal (Audio, Graphics, Camera, Language - NO skins/hats) */}
      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onClose={() => {
          setIsSettingsOpen(false);
          if (appScreen === 'playing') {
            setIsPauseOpen(true);
          }
        }}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* Wardrobe & Skins Modal */}
      <WardrobeModal
        isOpen={isWardrobeOpen}
        settings={settings}
        onClose={() => {
          setIsWardrobeOpen(false);
          if (appScreen === 'playing') {
            setIsPauseOpen(true);
          }
        }}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* Pause Menu Modal (Settings + Wardrobe & Skin selection + Levels + Restart + Main Menu) */}
      <PauseModal
        isOpen={isPauseOpen && appScreen === 'playing'}
        level={currentLevel}
        settings={settings}
        score={stats.score}
        cornCount={stats.cornCount}
        totalCorn={stats.totalCorn}
        deaths={stats.deaths}
        timeElapsed={stats.timeElapsed}
        onResume={handleResumeGame}
        onOpenWardrobe={() => {
          setIsPauseOpen(false);
          setIsWardrobeOpen(true);
        }}
        onOpenSettings={() => {
          setIsPauseOpen(false);
          setIsSettingsOpen(true);
        }}
        onOpenLevels={() => {
          setIsPauseOpen(false);
          setIsLevelsOpen(true);
        }}
        onRestartLevel={() => {
          handleResumeGame();
          canvasRef.current?.loadLevel(currentLevel);
        }}
        onMainMenu={() => {
          handleResumeGame();
          if (isMultiplayer) {
            leaveRoom();
            setIsMultiplayer(false);
          }
          setAppScreen('menu');
        }}
      />

      {/* Victory Level Completion Modal */}
      <VictoryModal
        isOpen={isVictoryOpen}
        level={currentLevel}
        timeElapsed={victoryData.timeElapsed}
        cornCount={victoryData.corns}
        totalCorn={stats.totalCorn}
        score={victoryData.score}
        language={settings.language}
        onNextLevel={handleNextLevel}
        onReplay={handleReplay}
        onOpenLevels={() => {
          setIsVictoryOpen(false);
          setIsLevelsOpen(true);
        }}
      />
    </div>
  );
}

