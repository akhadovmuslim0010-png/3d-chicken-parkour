import { RemotePlayerData, ChatMessage, PeerNetworkInfo, P2PNetworkStats, ChickenSkin, ChickenHat, ChickenCostume, ChickenNeckwear } from '../types';

export interface P2PNetworkCallbacks {
  onPlayerJoined: (player: RemotePlayerData) => void;
  onPlayerUpdated: (playerId: string, data: Partial<RemotePlayerData>) => void;
  onPlayerLeft: (playerId: string) => void;
  onCluck: (playerId: string, position?: [number, number, number]) => void;
  onChat: (message: ChatMessage) => void;
  onStatsChange: (stats: P2PNetworkStats, peers: PeerNetworkInfo[]) => void;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
  ],
};

interface PeerSession {
  id: string;
  name: string;
  skin: ChickenSkin;
  hat: ChickenHat;
  costume: ChickenCostume;
  neckwear: ChickenNeckwear;
  pc: RTCPeerConnection;
  fastChannel: RTCDataChannel | null; // Unreliable, low-latency UDP for position (ordered: false, maxRetransmits: 0)
  reliableChannel: RTCDataChannel | null; // Reliable TCP-like for chat & events
  ping: number;
  lastPingTime: number;
  channelState: 'connecting' | 'open' | 'closing' | 'closed';
  candidateType: string;
  iceCandidateQueue: RTCIceCandidateInit[];
}

export class P2PNetworkManager {
  private ws: WebSocket | null = null;
  private selfId: string = '';
  private selfName: string = 'Toyuq';
  private selfSkin: ChickenSkin = 'golden';
  private selfHat: ChickenHat = 'none';
  private selfCostume: ChickenCostume = 'none';
  private selfNeckwear: ChickenNeckwear = 'none';
  private baseRoomId: string = 'arena';
  private roomId: string = '';
  private roomName: string = '';
  private levelId: string = 'level-1';
  private peers: Map<string, PeerSession> = new Map();
  private callbacks: P2PNetworkCallbacks;
  private pingIntervalId: number | null = null;
  private isDestroyed: boolean = false;

  constructor(callbacks: P2PNetworkCallbacks) {
    this.callbacks = callbacks;
  }

  public connect({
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
  }) {
    this.disconnect();
    this.isDestroyed = false;

    const cleanRoom = (roomId || 'arena').trim().toLowerCase();
    this.baseRoomId = cleanRoom.includes(':')
      ? cleanRoom.split(':')[0]
      : cleanRoom.startsWith('arena-')
      ? 'arena'
      : cleanRoom;
    this.levelId = levelId || 'level-1';
    this.roomId = cleanRoom.includes(':') ? cleanRoom : `${this.baseRoomId}:${this.levelId}`;
    this.roomName = roomName;
    this.selfName = playerName;
    this.selfSkin = skin;
    this.selfHat = hat;
    this.selfCostume = costume;
    this.selfNeckwear = neckwear;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    const ws = new WebSocket(wsUrl);
    this.ws = ws;

    ws.onopen = () => {
      if (this.isDestroyed) return;
      // Send join room signaling message
      ws.send(
        JSON.stringify({
          type: 'join_room',
          baseRoomId: this.baseRoomId,
          roomId: this.roomId,
          roomName: this.roomName,
          playerName: this.selfName,
          skin: this.selfSkin,
          hat: this.selfHat,
          costume: this.selfCostume,
          neckwear: this.selfNeckwear,
          levelId: this.levelId,
        })
      );
    };

    ws.onmessage = async (event) => {
      if (this.isDestroyed) return;
      try {
        const msg = JSON.parse(event.data);
        await this.handleSignalingMessage(msg);
      } catch (err) {
        console.warn('[P2P Signaling] parse error:', err);
      }
    };

    ws.onclose = () => {
      this.updateStats();
    };

    ws.onerror = (err) => {
      console.warn('[P2P Signaling] WS error:', err);
    };

    // Periodic WebRTC Ping (Every 1.5 seconds) to measure true peer-to-peer round-trip time (RTT)
    this.pingIntervalId = window.setInterval(() => {
      this.measureP2PPing();
    }, 1500);
  }

  private async handleSignalingMessage(msg: any) {
    switch (msg.type) {
      case 'room_joined': {
        this.selfId = msg.selfId;
        if (msg.roomId) this.roomId = msg.roomId;
        if (msg.baseRoomId) this.baseRoomId = msg.baseRoomId;
        if (msg.levelId) this.levelId = msg.levelId;

        // Close any existing stale peer connections from previous level
        for (const [id] of this.peers.entries()) {
          this.closePeerSession(id);
        }
        this.peers.clear();

        // Connect to existing peers in this level's room via WebRTC P2P DataChannels
        if (Array.isArray(msg.players)) {
          for (const player of msg.players) {
            if (player.id && player.id !== this.selfId) {
              this.callbacks.onPlayerJoined(player);
              // As the newly joined peer, initiate WebRTC connection with existing peers
              await this.createPeerConnection(
                player.id,
                player.name,
                player.skin || 'golden',
                player.hat || 'none',
                player.costume || 'none',
                player.neckwear || 'none',
                true
              );
            }
          }
        }
        this.updateStats();
        break;
      }

      case 'player_joined': {
        const newPlayer = msg.player;
        if (!newPlayer || !newPlayer.id || newPlayer.id === this.selfId) break;
        this.callbacks.onPlayerJoined(newPlayer);
        // We will wait for them to send an offer, or create connection
        await this.createPeerConnection(
          newPlayer.id,
          newPlayer.name,
          newPlayer.skin || 'golden',
          newPlayer.hat || 'none',
          newPlayer.costume || 'none',
          newPlayer.neckwear || 'none',
          false
        );
        this.updateStats();
        break;
      }

      case 'player_left': {
        const pid = msg.playerId;
        this.closePeerSession(pid);
        this.callbacks.onPlayerLeft(pid);
        this.updateStats();
        break;
      }

      // WebRTC SDP Offer received from another peer via signaling relay
      case 'signal_offer': {
        const senderId = msg.senderId;
        const offer = msg.offer;
        await this.handleRemoteOffer(senderId, offer);
        break;
      }

      // WebRTC SDP Answer received from another peer via signaling relay
      case 'signal_answer': {
        const senderId = msg.senderId;
        const answer = msg.answer;
        await this.handleRemoteAnswer(senderId, answer);
        break;
      }

      // WebRTC ICE candidate received
      case 'signal_ice_candidate': {
        const senderId = msg.senderId;
        const candidate = msg.candidate;
        await this.handleRemoteIceCandidate(senderId, candidate);
        break;
      }

      // Fallback server relayed player updates (used if direct P2P data channel is still establishing)
      case 'player_updated': {
        const pid = msg.playerId;
        if (pid !== this.selfId) {
          const peer = this.peers.get(pid);
          // Only use server relay update if direct P2P channel is not open yet
          if (!peer || peer.channelState !== 'open') {
            this.callbacks.onPlayerUpdated(pid, msg.data);
          }
        }
        break;
      }

      case 'player_outfit_updated': {
        const pid = msg.playerId;
        if (pid !== this.selfId) {
          const peer = this.peers.get(pid);
          if (peer) {
            if (msg.skin) peer.skin = msg.skin;
            if (msg.hat !== undefined) peer.hat = msg.hat;
            if (msg.costume !== undefined) peer.costume = msg.costume;
            if (msg.neckwear !== undefined) peer.neckwear = msg.neckwear;
          }
          this.callbacks.onPlayerUpdated(pid, {
            skin: msg.skin,
            hat: msg.hat,
            costume: msg.costume,
            neckwear: msg.neckwear,
          });
          this.updateStats();
        }
        break;
      }

      case 'player_clucked': {
        const pid = msg.playerId;
        if (pid !== this.selfId) {
          this.callbacks.onCluck(pid, msg.position);
        }
        break;
      }

      case 'player_chatted': {
        this.callbacks.onChat({
          id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          playerId: msg.playerId,
          senderName: msg.senderName,
          text: msg.text,
          timestamp: msg.timestamp || Date.now(),
        });
        break;
      }
    }
  }

  // Create WebRTC RTCPeerConnection for a peer
  private async createPeerConnection(
    peerId: string,
    peerName: string,
    peerSkin: ChickenSkin,
    peerHat: ChickenHat = 'none',
    peerCostume: ChickenCostume = 'none',
    peerNeckwear: ChickenNeckwear = 'none',
    isInitiator: boolean = false
  ) {
    if (this.peers.has(peerId)) {
      return this.peers.get(peerId)!;
    }

    try {
      const pc = new RTCPeerConnection(RTC_CONFIG);
      const session: PeerSession = {
        id: peerId,
        name: peerName,
        skin: peerSkin,
        hat: peerHat,
        costume: peerCostume,
        neckwear: peerNeckwear,
        pc,
        fastChannel: null,
        reliableChannel: null,
        ping: 0,
        lastPingTime: 0,
        channelState: 'connecting',
        candidateType: 'direct',
        iceCandidateQueue: [],
      };

      this.peers.set(peerId, session);

      // ICE Candidate gathering handler
      pc.onicecandidate = (event) => {
        if (event.candidate && this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(
            JSON.stringify({
              type: 'signal_ice_candidate',
              targetId: peerId,
              candidate: event.candidate,
            })
          );
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          session.channelState = 'closed';
          this.updateStats();
        }
      };

      if (isInitiator) {
        // Create fast UDP data channel (unreliable, ordered: false for physics transforms)
        const fastChannel = pc.createDataChannel('chicken_p2p_fast', {
          ordered: false,
          maxRetransmits: 0,
        });
        this.setupDataChannel(session, fastChannel, 'fast');

        // Create reliable data channel for chat, emotes, clucks
        const reliableChannel = pc.createDataChannel('chicken_p2p_reliable', {
          ordered: true,
        });
        this.setupDataChannel(session, reliableChannel, 'reliable');

        // Create and send SDP offer
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(
            JSON.stringify({
              type: 'signal_offer',
              targetId: peerId,
              offer,
            })
          );
        }
      } else {
        // Listen for incoming data channels from initiator
        pc.ondatachannel = (event) => {
          const ch = event.channel;
          if (ch.label === 'chicken_p2p_fast') {
            this.setupDataChannel(session, ch, 'fast');
          } else {
            this.setupDataChannel(session, ch, 'reliable');
          }
        };
      }

      return session;
    } catch (err) {
      console.warn('[P2P RTCPeerConnection] create error:', err);
      return null;
    }
  }

  // Setup WebRTC DataChannel event listeners
  private setupDataChannel(session: PeerSession, channel: RTCDataChannel, type: 'fast' | 'reliable') {
    if (type === 'fast') {
      session.fastChannel = channel;
    } else {
      session.reliableChannel = channel;
    }

    channel.onopen = () => {
      session.channelState = 'open';
      this.updateStats();

      // Send local outfit info upon opening reliable P2P channel
      if (type === 'reliable' && channel.readyState === 'open') {
        try {
          channel.send(
            JSON.stringify({
              t: 'outfit',
              sk: this.selfSkin,
              ht: this.selfHat,
              cs: this.selfCostume,
              nw: this.selfNeckwear,
              name: this.selfName,
            })
          );
        } catch (e) {
          // ignore
        }
      }
    };

    channel.onclose = () => {
      session.channelState = 'closed';
      this.updateStats();
    };

    channel.onerror = (err) => {
      console.warn(`[P2P DataChannel] (${type}) error:`, err);
    };

    channel.onmessage = (event) => {
      this.handleP2PMessage(session.id, event.data);
    };
  }

  // Handle incoming data directly from peer over WebRTC DataChannel (UDP / Direct)
  private handleP2PMessage(senderId: string, rawData: string) {
    try {
      const packet = JSON.parse(rawData);
      switch (packet.t) {
        // Fast Physics / Position packet
        case 'p': {
          this.callbacks.onPlayerUpdated(senderId, {
            position: packet.pos,
            rotationY: packet.rot,
            isFlapping: packet.fl,
            isGrounded: packet.gr,
            speed: packet.spd,
            score: packet.sc,
            corns: packet.cr,
            isFinished: packet.fin,
          });
          break;
        }

        // Direct outfit packet
        case 'outfit': {
          const peer = this.peers.get(senderId);
          if (peer) {
            if (packet.sk) peer.skin = packet.sk;
            if (packet.ht !== undefined) peer.hat = packet.ht;
            if (packet.cs !== undefined) peer.costume = packet.cs;
            if (packet.nw !== undefined) peer.neckwear = packet.nw;
            if (packet.name) peer.name = packet.name;
          }
          this.callbacks.onPlayerUpdated(senderId, {
            name: packet.name,
            skin: packet.sk,
            hat: packet.ht,
            costume: packet.cs,
            neckwear: packet.nw,
          });
          this.updateStats();
          break;
        }

        // Direct Cluck packet
        case 'cluck': {
          this.callbacks.onCluck(senderId, packet.pos);
          break;
        }

        // Direct Chat message
        case 'chat': {
          this.callbacks.onChat({
            id: `p2p-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            playerId: senderId,
            senderName: packet.name || 'Toyuq',
            text: packet.text,
            timestamp: packet.ts || Date.now(),
          });
          break;
        }

        // P2P RTT Ping / Pong for latency measurement
        case 'ping': {
          const peer = this.peers.get(senderId);
          if (peer?.reliableChannel && peer.reliableChannel.readyState === 'open') {
            peer.reliableChannel.send(JSON.stringify({ t: 'pong', time: packet.time }));
          }
          break;
        }

        case 'pong': {
          const peer = this.peers.get(senderId);
          if (peer && packet.time) {
            const rtt = Math.round(performance.now() - packet.time);
            peer.ping = Math.max(1, rtt);
            this.updateStats();
          }
          break;
        }
      }
    } catch (err) {
      console.warn('[P2P Packet] parse error:', err);
    }
  }

  private async handleRemoteOffer(senderId: string, offer: RTCSessionDescriptionInit) {
    let session = this.peers.get(senderId);
    if (!session) {
      session = (await this.createPeerConnection(senderId, 'Toyuq', 'golden', 'none', 'none', 'none', false)) || undefined;
    }
    if (!session) return;

    try {
      await session.pc.setRemoteDescription(new RTCSessionDescription(offer));
      // Process any queued ICE candidates
      while (session.iceCandidateQueue.length > 0) {
        const cand = session.iceCandidateQueue.shift()!;
        await session.pc.addIceCandidate(new RTCIceCandidate(cand));
      }

      const answer = await session.pc.createAnswer();
      await session.pc.setLocalDescription(answer);

      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(
          JSON.stringify({
            type: 'signal_answer',
            targetId: senderId,
            answer,
          })
        );
      }
    } catch (err) {
      console.warn('[P2P Offer] handle error:', err);
    }
  }

  private async handleRemoteAnswer(senderId: string, answer: RTCSessionDescriptionInit) {
    const session = this.peers.get(senderId);
    if (!session) return;
    try {
      await session.pc.setRemoteDescription(new RTCSessionDescription(answer));
      while (session.iceCandidateQueue.length > 0) {
        const cand = session.iceCandidateQueue.shift()!;
        await session.pc.addIceCandidate(new RTCIceCandidate(cand));
      }
    } catch (err) {
      console.warn('[P2P Answer] handle error:', err);
    }
  }

  private async handleRemoteIceCandidate(senderId: string, candidate: RTCIceCandidateInit) {
    const session = this.peers.get(senderId);
    if (!session) return;
    try {
      if (session.pc.remoteDescription) {
        await session.pc.addIceCandidate(new RTCIceCandidate(candidate));
      } else {
        session.iceCandidateQueue.push(candidate);
      }
    } catch (err) {
      console.warn('[P2P ICE] add error:', err);
    }
  }

  // Send local player physics state via direct WebRTC DataChannel (P2P UDP)
  public broadcastPlayerState(state: {
    position: [number, number, number];
    rotationY: number;
    isFlapping: boolean;
    isGrounded: boolean;
    speed: number;
    score: number;
    corns: number;
    isFinished: boolean;
  }) {
    // Compact packet structure for ultra-fast throughput
    const packet = JSON.stringify({
      t: 'p',
      pos: state.position,
      rot: state.rotationY,
      fl: state.isFlapping ? 1 : 0,
      gr: state.isGrounded ? 1 : 0,
      spd: state.speed,
      sc: state.score,
      cr: state.corns,
      fin: state.isFinished ? 1 : 0,
    });

    let sentDirectCount = 0;
    for (const [, peer] of this.peers.entries()) {
      if (peer.fastChannel && peer.fastChannel.readyState === 'open') {
        try {
          peer.fastChannel.send(packet);
          sentDirectCount++;
        } catch (e) {
          // Ignore transient buffer full
        }
      }
    }

    // Fallback: If not all peers have active direct data channels, also send to signaling server
    if (sentDirectCount < this.peers.size && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player_update',
          position: state.position,
          rotationY: state.rotationY,
          isFlapping: state.isFlapping,
          isGrounded: state.isGrounded,
          speed: state.speed,
          score: state.score,
          corns: state.corns,
          isFinished: state.isFinished,
        })
      );
    }
  }

  // Broadcast outfit change to all peers and signaling server
  public broadcastOutfitChange(outfit: {
    skin?: ChickenSkin;
    hat?: ChickenHat;
    costume?: ChickenCostume;
    neckwear?: ChickenNeckwear;
  }) {
    if (outfit.skin) this.selfSkin = outfit.skin;
    if (outfit.hat !== undefined) this.selfHat = outfit.hat;
    if (outfit.costume !== undefined) this.selfCostume = outfit.costume;
    if (outfit.neckwear !== undefined) this.selfNeckwear = outfit.neckwear;

    const packet = JSON.stringify({
      t: 'outfit',
      sk: this.selfSkin,
      ht: this.selfHat,
      cs: this.selfCostume,
      nw: this.selfNeckwear,
      name: this.selfName,
    });

    for (const [, peer] of this.peers.entries()) {
      if (peer.reliableChannel && peer.reliableChannel.readyState === 'open') {
        try {
          peer.reliableChannel.send(packet);
        } catch (e) {
          // ignore
        }
      }
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player_outfit_update',
          skin: this.selfSkin,
          hat: this.selfHat,
          costume: this.selfCostume,
          neckwear: this.selfNeckwear,
        })
      );
    }
  }

  // Send Cluck event directly over P2P DataChannels
  public broadcastCluck(position?: [number, number, number]) {
    const packet = JSON.stringify({
      t: 'cluck',
      pos: position,
    });

    for (const [, peer] of this.peers.entries()) {
      if (peer.reliableChannel && peer.reliableChannel.readyState === 'open') {
        peer.reliableChannel.send(packet);
      }
    }

    // Also send to signaling server for fallback
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player_cluck',
          position,
        })
      );
    }
  }

  // Send Chat message directly over P2P DataChannels
  public broadcastChat(text: string) {
    const packet = JSON.stringify({
      t: 'chat',
      name: this.selfName,
      text: text.slice(0, 80),
      ts: Date.now(),
    });

    for (const [, peer] of this.peers.entries()) {
      if (peer.reliableChannel && peer.reliableChannel.readyState === 'open') {
        peer.reliableChannel.send(packet);
      }
    }

    // Also send to signaling server so all peers receive it
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'player_chat',
          text,
        })
      );
    }
  }

  // Change world / level for current room - switches only this player's world
  public changeLevel(levelId: string) {
    if (!levelId || levelId === this.levelId) return;

    // 1. Close all active P2P connections to peers in the previous level
    for (const [id] of this.peers.entries()) {
      this.closePeerSession(id);
    }
    this.peers.clear();
    this.updateStats();

    // 2. Update level and target room
    this.levelId = levelId;
    this.roomId = `${this.baseRoomId}:${this.levelId}`;

    // 3. Inform server to move this player into the new level's room
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'switch_level',
          baseRoomId: this.baseRoomId,
          levelId: this.levelId,
          roomName: this.roomName,
        })
      );
    }
  }

  // Measure direct P2P ping
  private measureP2PPing() {
    const now = performance.now();
    for (const [, peer] of this.peers.entries()) {
      if (peer.reliableChannel && peer.reliableChannel.readyState === 'open') {
        peer.lastPingTime = now;
        try {
          peer.reliableChannel.send(JSON.stringify({ t: 'ping', time: now }));
        } catch (e) {
          // Ignore
        }
      }
    }
  }

  private updateStats() {
    const peerList: PeerNetworkInfo[] = [];
    let directCount = 0;
    let totalPing = 0;
    let pingCount = 0;

    for (const [id, session] of this.peers.entries()) {
      const isDirect = session.channelState === 'open';
      if (isDirect) directCount++;
      if (session.ping > 0) {
        totalPing += session.ping;
        pingCount++;
      }

      peerList.push({
        id,
        name: session.name,
        skin: session.skin,
        ping: session.ping || 15,
        isDirectP2P: isDirect,
        channelState: session.channelState,
        candidateType: session.candidateType,
      });
    }

    const avgPing = pingCount > 0 ? Math.round(totalPing / pingCount) : directCount > 0 ? 12 : 25;

    const stats: P2PNetworkStats = {
      isP2PActive: directCount > 0 || (this.ws?.readyState === WebSocket.OPEN && this.peers.size > 0),
      directPeersCount: directCount,
      totalPeersCount: this.peers.size,
      averagePing: avgPing,
      mode: directCount > 0 ? 'p2p_mesh' : this.ws?.readyState === WebSocket.OPEN ? 'signaling_relay' : 'disconnected',
    };

    this.callbacks.onStatsChange(stats, peerList);
  }

  private closePeerSession(peerId: string) {
    const session = this.peers.get(peerId);
    if (session) {
      try {
        session.fastChannel?.close();
        session.reliableChannel?.close();
        session.pc.close();
      } catch (e) {
        // Ignore
      }
      this.peers.delete(peerId);
    }
  }

  public disconnect() {
    this.isDestroyed = true;
    if (this.pingIntervalId) {
      clearInterval(this.pingIntervalId);
      this.pingIntervalId = null;
    }

    for (const [id] of this.peers.entries()) {
      this.closePeerSession(id);
    }
    this.peers.clear();

    if (this.ws) {
      if (this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'leave_room' }));
      }
      this.ws.close();
      this.ws = null;
    }

    this.selfId = '';
    this.roomId = '';
    this.updateStats();
  }

  public getSelfId() {
    return this.selfId;
  }
}
