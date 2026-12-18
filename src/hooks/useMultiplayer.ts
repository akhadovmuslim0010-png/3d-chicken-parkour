import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RemotePlayerData, ChatMessage, PeerNetworkInfo, P2PNetworkStats, ChickenSkin, ChickenHat, ChickenCostume, ChickenNeckwear } from '../types';
import { GameCanvasHandle } from '../components/GameCanvas';
import { P2PNetworkManager } from '../services/p2pNetwork';

interface UseMultiplayerOptions {
  canvasRef: React.RefObject<GameCanvasHandle>;
}

export function useMultiplayer({ canvasRef }: UseMultiplayerOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);
  const [currentRoomName, setCurrentRoomName] = useState<string>('');
  const [selfPlayerId, setSelfPlayerId] = useState<string>('');
  const [selfPlayerName, setSelfPlayerName] = useState<string>('');
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayerData[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [peerNetworkList, setPeerNetworkList] = useState<PeerNetworkInfo[]>([]);
  const [p2pStats, setP2PStats] = useState<P2PNetworkStats>({
    isP2PActive: false,
    directPeersCount: 0,
    totalPeersCount: 0,
    averagePing: 0,
    mode: 'disconnected',
  });

  const p2pManagerRef = useRef<P2PNetworkManager | null>(null);
  const updateTimerRef = useRef<number | null>(null);

  const leaveRoom = useCallback(() => {
    if (updateTimerRef.current) {
      clearInterval(updateTimerRef.current);
      updateTimerRef.current = null;
    }
    if (p2pManagerRef.current) {
      p2pManagerRef.current.disconnect();
      p2pManagerRef.current = null;
    }
    setIsConnected(false);
    setCurrentRoomId(null);
    setCurrentRoomName('');
    setRemotePlayers([]);
    setPeerNetworkList([]);
    setP2PStats({
      isP2PActive: false,
      directPeersCount: 0,
      totalPeersCount: 0,
      averagePing: 0,
      mode: 'disconnected',
    });
    canvasRef.current?.clearRemotePlayers();
  }, [canvasRef]);

  const joinRoom = useCallback(
    ({
      roomId,
      roomName,
      playerName,
      skin,
      hat = 'none',
      costume = 'none',
      neckwear = 'none',
      levelId,
    }: {
      roomId: string;
      roomName: string;
      playerName: string;
      skin: ChickenSkin;
      hat?: ChickenHat;
      costume?: ChickenCostume;
      neckwear?: ChickenNeckwear;
      levelId: string;
    }) => {
      leaveRoom();

      const manager = new P2PNetworkManager({
        onPlayerJoined: (player) => {
          setRemotePlayers((prev) => {
            const filtered = prev.filter((p) => p.id !== player.id);
            return [...filtered, player];
          });
          canvasRef.current?.updateRemotePlayer(player.id, {
            name: player.name,
            skin: player.skin,
            hat: player.hat,
            costume: player.costume,
            neckwear: player.neckwear,
            position: player.position,
            rotationY: player.rotationY,
            isFlapping: player.isFlapping,
            isGrounded: player.isGrounded,
            speed: player.speed,
          });
          setChatMessages((prev) => [
            ...prev,
            {
              id: `join-${player.id}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              playerId: 'system',
              senderName: 'Sistem (P2P)',
              text: `🐔 ${player.name} otağa qoşuldu!`,
              timestamp: Date.now(),
            },
          ]);
        },

        onPlayerUpdated: (pid, data) => {
          setRemotePlayers((prev) =>
            prev.map((p) => (p.id === pid ? { ...p, ...data } : p))
          );
          canvasRef.current?.updateRemotePlayer(pid, data as any);
        },

        onPlayerLeft: (pid) => {
          setRemotePlayers((prev) => prev.filter((p) => p.id !== pid));
          canvasRef.current?.removeRemotePlayer(pid);
          setChatMessages((prev) => [
            ...prev,
            {
              id: `leave-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              playerId: 'system',
              senderName: 'Sistem (P2P)',
              text: `💨 Oyunçu ayrıldı.`,
              timestamp: Date.now(),
            },
          ]);
        },

        onCluck: (pid, pos) => {
          canvasRef.current?.triggerRemoteCluck(pid, pos);
        },

        onChat: (msg) => {
          setChatMessages((prev) => [...prev, msg]);
        },

        onStatsChange: (stats, peers) => {
          setP2PStats(stats);
          setPeerNetworkList(peers);
        },
      });

      p2pManagerRef.current = manager;
      manager.connect({ roomId, roomName, playerName, skin, hat, costume, neckwear, levelId });

      setIsConnected(true);
      setCurrentRoomId(roomId);
      setCurrentRoomName(roomName);
      setSelfPlayerName(playerName);

      // High-Frequency P2P Physics Sync loop (30-40 Hz for ultra-smooth real-time UDP replication)
      if (updateTimerRef.current) clearInterval(updateTimerRef.current);
      updateTimerRef.current = window.setInterval(() => {
        if (canvasRef.current && p2pManagerRef.current) {
          const state = canvasRef.current.getLocalPlayerPhysicsState();
          if (state) {
            p2pManagerRef.current.broadcastPlayerState(state);
            // Sync self ID when assigned
            const sid = p2pManagerRef.current.getSelfId();
            if (sid && sid !== selfPlayerId) {
              setSelfPlayerId(sid);
            }
          }
        }
      }, 35);
    },
    [canvasRef, leaveRoom, selfPlayerId]
  );

  const sendCluck = useCallback(() => {
    if (canvasRef.current && p2pManagerRef.current) {
      const state = canvasRef.current.getLocalPlayerPhysicsState();
      p2pManagerRef.current.broadcastCluck(state?.position);
    }
  }, [canvasRef]);

  const sendChatMessage = useCallback((text: string) => {
    if (p2pManagerRef.current) {
      p2pManagerRef.current.broadcastChat(text);
    }
  }, []);

  const updateLocalOutfit = useCallback((outfit: {
    skin?: ChickenSkin;
    hat?: ChickenHat;
    costume?: ChickenCostume;
    neckwear?: ChickenNeckwear;
  }) => {
    if (p2pManagerRef.current) {
      p2pManagerRef.current.broadcastOutfitChange(outfit);
    }
  }, []);

  const changeLevel = useCallback((levelId: string) => {
    setRemotePlayers([]);
    canvasRef.current?.clearRemotePlayers();
    if (p2pManagerRef.current) {
      p2pManagerRef.current.changeLevel(levelId);
    }
  }, [canvasRef]);

  useEffect(() => {
    return () => {
      if (updateTimerRef.current) {
        clearInterval(updateTimerRef.current);
      }
      if (p2pManagerRef.current) {
        p2pManagerRef.current.disconnect();
      }
    };
  }, []);

  return {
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
    sendCluck,
    sendChatMessage,
    updateLocalOutfit,
    changeLevel,
  };
}
