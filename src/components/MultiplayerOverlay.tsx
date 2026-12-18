import React from 'react';
import { RemotePlayerData, PeerNetworkInfo, P2PNetworkStats } from '../types';

interface MultiplayerOverlayProps {
  roomId: string;
  roomName: string;
  selfPlayer: { id: string; name: string; score: number; corns: number; isFinished: boolean };
  remotePlayers: RemotePlayerData[];
  chatMessages?: any[];
  p2pStats?: P2PNetworkStats;
  peerNetworkList?: PeerNetworkInfo[];
  onSendMessage?: (text: string) => void;
  onCluck?: () => void;
  onLeaveRoom: () => void;
}

export const MultiplayerOverlay: React.FC<MultiplayerOverlayProps> = ({
  selfPlayer,
  remotePlayers,
}) => {
  // Combine and sort leaderboard with no duplicate players
  const uniqueRemotes = remotePlayers.filter((p) => p.id && p.id !== selfPlayer.id);
  const allPlayers = [
    { ...selfPlayer, id: selfPlayer.id || 'local-player', isSelf: true },
    ...uniqueRemotes.map((p) => ({ ...p, isSelf: false })),
  ].sort((a, b) => {
    if (a.isFinished && !b.isFinished) return -1;
    if (!a.isFinished && b.isFinished) return 1;
    return (b.score || 0) - (a.score || 0);
  });

  return (
    <div id="multiplayer-hud-overlay" className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-4 sm:p-6 select-none">
      {/* Top Right: Live Leaderboard positioned directly under Pause Button */}
      <div className="flex items-start justify-end w-full pt-12 sm:pt-14">
        {/* Live Leaderboard - Minimal Transparent */}
        <div className="pointer-events-auto max-w-[180px] w-full flex flex-col gap-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          {allPlayers.map((p, idx) => (
            <div
              key={p.isSelf ? `self-${p.id}` : `remote-${p.id || idx}`}
              className={`flex items-center justify-between text-xs py-0.5 ${
                p.isSelf ? 'font-black text-amber-300' : 'font-semibold text-white/90'
              }`}
            >
              <div className="flex items-center gap-1.5 truncate max-w-[125px]">
                <span className="text-xs font-mono font-bold text-amber-400">#{idx + 1}</span>
                <span className="truncate">{p.name}</span>
              </div>
              <div className="text-xs font-mono font-bold text-amber-400">
                {p.isFinished ? '🏁' : `${p.score}p`}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
