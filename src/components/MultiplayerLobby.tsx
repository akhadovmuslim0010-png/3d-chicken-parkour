import React, { useState, useEffect } from 'react';
import { ArrowLeft, Users, Plus, LogIn, RefreshCw, Sparkles, Copy, Check, Radio } from 'lucide-react';
import { RoomSummary, ChickenSkin, ChickenHat, ChickenCostume, ChickenNeckwear, LanguageCode } from '../types';
import { LEVELS } from '../game/levels';
import { ChickenPreview3D } from './ChickenPreview3D';
import { getLevelName, getLevelDifficulty } from '../i18n/levelTranslations';

interface MultiplayerLobbyProps {
  isOpen: boolean;
  language?: LanguageCode;
  onClose: () => void;
  onJoinRoom: (options: {
    roomId: string;
    roomName: string;
    playerName: string;
    skin: ChickenSkin;
    hat?: ChickenHat;
    costume?: ChickenCostume;
    neckwear?: ChickenNeckwear;
    levelId: string;
  }) => void;
}

const DEFAULT_NAMES = [
  'Qızıl Toyuq',
  'Super Xoruz',
  'Kiber Cücə',
  'Uçan Toyuq',
  'Parkur Ustası',
  'Şimşək Qanad',
  'Ninja Toyuq',
];

const SKINS: { id: ChickenSkin; name: string; emoji: string }[] = [
  { id: 'white', name: 'Ağ', emoji: '🐔' },
  { id: 'golden', name: 'Qızıl', emoji: '🌟' },
  { id: 'rooster', name: 'Xoruz', emoji: '🐓' },
  { id: 'black', name: 'Qara', emoji: '🥷' },
  { id: 'chick', name: 'Cücə', emoji: '🐥' },
  { id: 'rainbow', name: 'Spektr', emoji: '🌈' },
  { id: 'phoenix', name: 'Simurq', emoji: '🔥' },
  { id: 'cyberpunk', name: 'Kiber', emoji: '⚡' },
  { id: 'peacock', name: 'Tovuz', emoji: '🦚' },
  { id: 'silver', name: 'Gümüş', emoji: '🛡️' },
  { id: 'spotted', name: 'Xallı', emoji: '🥚' },
  { id: 'emerald', name: 'Zümrüd', emoji: '💎' },
  { id: 'shadow', name: 'Kölgə', emoji: '🌌' },
];

const LEVEL_ICONS: Record<string, string> = {
  'level-1': '🌾',
  'level-2': '☁️',
  'level-3': '🌋',
  'level-4': '⚡',
  'level-5': '🍄',
  'level-6': '❄️',
  'level-7': '🍭',
  'level-8': '🏜️',
  'level-9': '🚀',
  'level-10': '👑',
};

export const MultiplayerLobby: React.FC<MultiplayerLobbyProps> = ({
  isOpen,
  language = 'en',
  onClose,
  onJoinRoom,
}) => {
  const [activeTab, setActiveTab] = useState<'quick' | 'create' | 'join' | 'browse'>('quick');
  const [playerName, setPlayerName] = useState(() => {
    return localStorage.getItem('chicken_player_name') || DEFAULT_NAMES[Math.floor(Math.random() * DEFAULT_NAMES.length)];
  });
  const [selectedSkin, setSelectedSkin] = useState<ChickenSkin>(() => {
    return (localStorage.getItem('chicken_skin') as ChickenSkin) || 'golden';
  });

  const savedHat = (localStorage.getItem('chicken_hat') as ChickenHat) || 'none';
  const savedCostume = (localStorage.getItem('chicken_costume') as ChickenCostume) || 'none';
  const savedNeckwear = (localStorage.getItem('chicken_neckwear') as ChickenNeckwear) || 'none';

  // Create room state
  const [createRoomName, setCreateRoomName] = useState('Toyuq Parkur Yarışı');
  const [createRoomCode, setCreateRoomCode] = useState(() => 'arena-' + Math.floor(100 + Math.random() * 900));
  const [selectedLevelId, setSelectedLevelId] = useState<string>(LEVELS[0].id);
  const [copiedLink, setCopiedLink] = useState(false);

  // Join room state
  const [joinRoomCode, setJoinRoomCode] = useState('');

  // Browse public rooms list
  const [roomsList, setRoomsList] = useState<RoomSummary[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);

  const fetchRooms = async () => {
    setIsLoadingRooms(true);
    try {
      const res = await fetch('/api/rooms');
      if (res.ok) {
        const data = await res.json();
        setRoomsList(data.rooms || []);
      }
    } catch (e) {
      console.warn('Could not fetch rooms list:', e);
    } finally {
      setIsLoadingRooms(false);
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'browse') {
      fetchRooms();
    }
  }, [isOpen, activeTab]);

  // Check URL hash/query for direct room invitation
  useEffect(() => {
    if (!isOpen) return;
    const hash = window.location.hash;
    const match = hash.match(/#(?:p2p|room)=([a-zA-Z0-9-_]+)/);
    if (match && match[1]) {
      setJoinRoomCode(match[1]);
      setActiveTab('join');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveProfile = () => {
    const trimmed = playerName.trim() || 'Toyuq';
    localStorage.setItem('chicken_player_name', trimmed);
    localStorage.setItem('chicken_skin', selectedSkin);
    return trimmed;
  };

  const handleQuickMatch = () => {
    const name = handleSaveProfile();
    const targetLvl = LEVELS.find((l) => l.id === selectedLevelId) || LEVELS[0];
    const lvlName = getLevelName(targetLvl, language);
    onJoinRoom({
      roomId: `arena-${targetLvl.id}`,
      roomName: `${lvlName} Arenası`,
      playerName: name,
      skin: selectedSkin,
      hat: savedHat,
      costume: savedCostume,
      neckwear: savedNeckwear,
      levelId: targetLvl.id,
    });
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = handleSaveProfile();
    const code = createRoomCode.trim().toLowerCase() || 'room-1';
    onJoinRoom({
      roomId: code,
      roomName: createRoomName.trim() || `Otaq #${code}`,
      playerName: name,
      skin: selectedSkin,
      hat: savedHat,
      costume: savedCostume,
      neckwear: savedNeckwear,
      levelId: selectedLevelId,
    });
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = handleSaveProfile();
    const code = joinRoomCode.trim().toLowerCase();
    if (!code) return;
    onJoinRoom({
      roomId: code,
      roomName: `Otaq #${code}`,
      playerName: name,
      skin: selectedSkin,
      hat: savedHat,
      costume: savedCostume,
      neckwear: savedNeckwear,
      levelId: selectedLevelId,
    });
  };

  const handleCopyInviteLink = () => {
    const link = `${window.location.origin}${window.location.pathname}#room=${createRoomCode.trim().toLowerCase()}`;
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div
      id="multiplayer-lobby-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-fadeIn select-none"
    >
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                <Radio className="w-5 h-5 text-emerald-400 animate-pulse" />
                Çoxnəfərli Oyun Otaqları
              </h2>
              <p className="text-xs text-slate-400">Dostlarınla birgə parkur yarışlarına qoşul</p>
            </div>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Top Row: 3D Preview (Left) + Player Name and Skin Picker (Right) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-slate-950/50 p-4 rounded-2xl border border-slate-800">
            <div className="md:col-span-4 h-48 sm:h-56">
              <ChickenPreview3D
                skin={selectedSkin}
                hat={savedHat}
                costume={savedCostume}
                neckwear={savedNeckwear}
                className="w-full h-full"
              />
            </div>

            <div className="md:col-span-8 flex flex-col justify-between space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Oyunçu Adınız
                </label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  maxLength={16}
                  placeholder="Adınızı daxil edin..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors text-sm"
                />
              </div>

              <div>
                <span className="text-xs font-bold text-slate-400 block mb-1.5">Dəri Seçimi:</span>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-28 overflow-y-auto pr-1">
                  {SKINS.map((skin) => {
                    const isSelected = selectedSkin === skin.id;
                    return (
                      <button
                        key={skin.id}
                        type="button"
                        onClick={() => setSelectedSkin(skin.id)}
                        className={`flex flex-col items-center justify-center p-1.5 rounded-xl border text-xs font-bold transition-all ${
                          isSelected
                            ? 'bg-amber-500/25 border-amber-400 text-amber-300 shadow scale-105'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <span className="text-lg mb-0.5">{skin.emoji}</span>
                        <span className="text-[10px] truncate max-w-full">{skin.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="grid grid-cols-4 rounded-xl bg-slate-950/80 p-1 border border-slate-800 text-xs font-bold">
            <button
              onClick={() => setActiveTab('quick')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'quick' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Tez Qoşul
            </button>
            <button
              onClick={() => setActiveTab('create')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'create' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Otaq Yarat
            </button>
            <button
              onClick={() => setActiveTab('join')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'join' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Koda Görə
            </button>
            <button
              onClick={() => setActiveTab('browse')}
              className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'browse' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Otaqlar
            </button>
          </div>

          {/* Tab 1: Quick Match */}
          {activeTab === 'quick' && (
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-5 space-y-4">
              <div className="text-center space-y-1">
                <h3 className="text-base sm:text-lg font-black text-white flex items-center justify-center gap-2">
                  <span>🌍</span> Dünyanı Seç və Yarışa Qoşul
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Hər xəritə tamamilə fərqli və təcrid olunmuş dünyadır. Oynamaq istədiyiniz xəritəni seçin və dərhal həmin dünyanın onlayn arenasına daxil olun.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">Parkur Dünyaları ({LEVELS.length} Xəritə):</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 max-h-48 overflow-y-auto pr-1">
                  {LEVELS.map((lvl) => {
                    const isSel = selectedLevelId === lvl.id;
                    const icon = LEVEL_ICONS[lvl.id] || '🌐';
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setSelectedLevelId(lvl.id)}
                        className={`p-2.5 rounded-xl border text-left text-xs transition-all relative overflow-hidden flex flex-col justify-between ${
                          isSel
                            ? 'bg-amber-500/20 border-amber-400 text-white shadow-md ring-1 ring-amber-400/50'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-lg">{icon}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-amber-400 font-mono">
                            #{lvl.id.replace('level-', '')}
                          </span>
                        </div>
                        <div className="font-black text-slate-200 text-xs truncate">{getLevelName(lvl, language)}</div>
                        <div className="text-[10px] text-amber-400/90 font-medium mt-0.5">{getLevelDifficulty(lvl.difficulty, language)}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                id="quick-join-action-btn"
                onClick={handleQuickMatch}
                className="w-full py-3 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 active:scale-95 transition-all block"
              >
                {LEVEL_ICONS[selectedLevelId] || '🚀'} {getLevelName(LEVELS.find((l) => l.id === selectedLevelId) || LEVELS[0], language)} Arenasına Başla
              </button>
            </div>
          )}

          {/* Tab 2: Create Room */}
          {activeTab === 'create' && (
            <form onSubmit={handleCreateSubmit} className="space-y-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">Otaq Adı</label>
                  <input
                    type="text"
                    value={createRoomName}
                    onChange={(e) => setCreateRoomName(e.target.value)}
                    required
                    placeholder="Məs: Dostlar Yarışı"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5">Otaq Kodu</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={createRoomCode}
                      onChange={(e) => setCreateRoomCode(e.target.value.toLowerCase())}
                      required
                      placeholder="Məs: arena-101"
                      className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 text-sm font-mono focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={handleCopyInviteLink}
                      title="Dəvət Linkini Kopyala"
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1 transition-colors"
                    >
                      {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedLink ? 'Kopyalandı' : 'Link'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">Otağın Dünyası / Xəritəsi</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 max-h-40 overflow-y-auto pr-1">
                  {LEVELS.map((lvl) => {
                    const isSel = selectedLevelId === lvl.id;
                    const icon = LEVEL_ICONS[lvl.id] || '🌐';
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setSelectedLevelId(lvl.id)}
                        className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                          isSel
                            ? 'bg-amber-500/20 border-amber-400 text-white shadow-md ring-1 ring-amber-400/50'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-base">{icon}</span>
                          <span className="text-[10px] text-amber-400 font-mono">#{lvl.id.replace('level-', '')}</span>
                        </div>
                        <div className="font-black text-slate-200 truncate">{getLevelName(lvl, language)}</div>
                        <div className="text-[10px] text-amber-400/80 mt-0.5">{getLevelDifficulty(lvl.difficulty, language)}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                id="create-room-submit-btn"
                className="w-full py-3 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              >
                DÜNYANI YARAT VƏ BAŞLA
              </button>
            </form>
          )}

          {/* Tab 3: Join by Code */}
          {activeTab === 'join' && (
            <form onSubmit={handleJoinSubmit} className="space-y-4 text-center bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6">
              <div className="max-w-md mx-auto">
                <label className="block text-xs font-bold text-slate-400 mb-2">
                  Dostunuzun verdiyi Otaq Kodunu daxil edin
                </label>
                <input
                  type="text"
                  value={joinRoomCode}
                  onChange={(e) => setJoinRoomCode(e.target.value.toLowerCase())}
                  required
                  placeholder="Məs: arena-101"
                  className="w-full text-center tracking-widest text-lg font-mono px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 placeholder-slate-600 focus:outline-none focus:border-amber-400 uppercase"
                />
              </div>

              <button
                type="submit"
                id="join-code-submit-btn"
                disabled={!joinRoomCode.trim()}
                className="w-full max-w-md mx-auto py-3 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              >
                OTAĞA DAXİL OL
              </button>
            </form>
          )}

          {/* Tab 4: Browse Public Rooms */}
          {activeTab === 'browse' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400">Aktiv Otaqlar və Dünyalar</span>
                <button
                  onClick={fetchRooms}
                  disabled={isLoadingRooms}
                  className="flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRooms ? 'animate-spin' : ''}`} />
                  Yenilə
                </button>
              </div>

              {roomsList.length === 0 ? (
                <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-8 text-center">
                  <p className="text-sm text-slate-400">Hal-hazırda aktiv xüsusi otaq yoxdur.</p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold hover:bg-amber-500/30 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Otaq Yarat
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {roomsList.map((rm) => {
                    const level = LEVELS.find((l) => l.id === rm.levelId) || LEVELS[0];
                    const icon = LEVEL_ICONS[rm.levelId] || '🌐';
                    return (
                      <div
                        key={rm.id}
                        className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-lg">
                            {icon}
                          </div>
                          <div>
                            <div className="font-bold text-sm text-white flex items-center gap-2">
                              <span>{rm.name}</span>
                            </div>
                            <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                              <span className="font-mono text-amber-400">#{rm.id}</span>
                              <span>•</span>
                              <span className="text-slate-300 font-semibold">{getLevelName(level, language)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" />
                            {rm.playersCount}/{rm.maxPlayers}
                          </span>
                          <button
                            onClick={() => {
                              const name = handleSaveProfile();
                              onJoinRoom({
                                roomId: rm.id,
                                roomName: rm.name,
                                playerName: name,
                                skin: selectedSkin,
                                hat: savedHat,
                                costume: savedCostume,
                                neckwear: savedNeckwear,
                                levelId: rm.levelId,
                              });
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-all active:scale-95"
                          >
                            Qoşul
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
