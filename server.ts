import express from "express";
import http from "http";
import path from "path";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";

interface PlayerData {
  id: string;
  name: string;
  skin: string;
  hat?: string;
  costume?: string;
  neckwear?: string;
  color?: string;
  position: [number, number, number];
  rotationY: number;
  isFlapping: boolean;
  isGrounded: boolean;
  speed: number;
  score: number;
  corns: number;
  checkpoint: number;
  isFinished: boolean;
  finishTime?: number;
  lastActive: number;
}

interface RoomData {
  id: string;
  name: string;
  levelId: string;
  maxPlayers: number;
  createdAt: number;
  players: Map<string, { socket: WebSocket; data: PlayerData }>;
}

const rooms = new Map<string, RoomData>();

// Helper to sanitize room list for clients
function getPublicRoomsList() {
  const list: any[] = [];
  for (const [id, r] of rooms.entries()) {
    list.push({
      id: r.id,
      name: r.name,
      levelId: r.levelId,
      playersCount: r.players.size,
      maxPlayers: r.maxPlayers,
      createdAt: r.createdAt,
    });
  }
  return list;
}

async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  const PORT = Number(process.env.PORT) || 3000;
  const server = http.createServer(app);

  app.use(express.json());

  // SEO Routes for Google Search Indexing
  app.get("/robots.txt", (req, res) => {
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    res.type("text/plain");
    res.send(`User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get("/sitemap.xml", (req, res) => {
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    res.type("application/xml");
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        `  <url>\n` +
        `    <loc>${baseUrl}/</loc>\n` +
        `    <changefreq>weekly</changefreq>\n` +
        `    <priority>1.0</priority>\n` +
        `  </url>\n` +
        `</urlset>`
    );
  });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", activeRooms: rooms.size });
  });

  app.get("/api/rooms", (req, res) => {
    res.json({ rooms: getPublicRoomsList() });
  });

  // WebSocket Server Setup
  const wss = new WebSocketServer({ server, path: "/ws" });
  const aliveSockets = new WeakMap<WebSocket, boolean>();

  // Heartbeat interval to terminate stale/ghost connections in public online play
  const heartbeatInterval = setInterval(() => {
    for (const client of wss.clients) {
      if (aliveSockets.get(client) === false) {
        client.terminate();
        continue;
      }
      aliveSockets.set(client, false);
      if (client.readyState === WebSocket.OPEN) {
        client.ping();
      }
    }
  }, 30000);

  wss.on("close", () => {
    clearInterval(heartbeatInterval);
  });

  wss.on("connection", (ws: WebSocket) => {
    aliveSockets.set(ws, true);
    ws.on("pong", () => {
      aliveSockets.set(ws, true);
    });
    let currentRoomId: string | null = null;
    let playerId: string = Math.random().toString(36).substring(2, 9);

    ws.on("message", (rawMessage: string) => {
      try {
        const msg = JSON.parse(rawMessage.toString());

        switch (msg.type) {
          case "list_rooms": {
            ws.send(
              JSON.stringify({
                type: "rooms_list",
                rooms: getPublicRoomsList(),
              })
            );
            break;
          }

          case "create_room":
          case "join_room": {
            const baseRoomId = (msg.baseRoomId || (msg.roomId ? msg.roomId.split(':')[0] : "arena")).trim().toLowerCase();
            const levelId = msg.levelId || "level-1";
            const compositeRoomId = msg.roomId && msg.roomId.includes(':') ? msg.roomId : `${baseRoomId}:${levelId}`;
            const roomName = (msg.roomName || `Otaq #${baseRoomId}`).trim();
            const playerName = (msg.playerName || "Toyuq").trim().slice(0, 16);
            const skin = msg.skin || "white";
            const hat = msg.hat || "none";
            const costume = msg.costume || "none";
            const neckwear = msg.neckwear || "none";

            // If already in a room, leave it first
            if (currentRoomId && rooms.has(currentRoomId)) {
              const oldRoom = rooms.get(currentRoomId)!;
              oldRoom.players.delete(playerId);
              if (oldRoom.players.size === 0) {
                rooms.delete(currentRoomId);
              } else {
                broadcastToRoom(oldRoom, {
                  type: "player_left",
                  playerId,
                });
              }
            }

            let room = rooms.get(compositeRoomId);
            if (!room) {
              room = {
                id: compositeRoomId,
                name: roomName,
                levelId,
                maxPlayers: 8,
                createdAt: Date.now(),
                players: new Map(),
              };
              rooms.set(compositeRoomId, room);
            }

            // Add player
            const newPlayerData: PlayerData = {
              id: playerId,
              name: playerName,
              skin,
              hat,
              costume,
              neckwear,
              position: [0, 2, 0],
              rotationY: 0,
              isFlapping: false,
              isGrounded: true,
              speed: 0,
              score: 0,
              corns: 0,
              checkpoint: 0,
              isFinished: false,
              lastActive: Date.now(),
            };

            room.players.set(playerId, { socket: ws, data: newPlayerData });
            currentRoomId = compositeRoomId;

            // Prepare list of existing other players in this level's room
            const existingPlayers: PlayerData[] = [];
            for (const [pId, p] of room.players.entries()) {
              if (pId !== playerId) {
                existingPlayers.push(p.data);
              }
            }

            // Confirm join to this client
            ws.send(
              JSON.stringify({
                type: "room_joined",
                roomId: room.id,
                baseRoomId,
                roomName: room.name,
                levelId: room.levelId,
                selfId: playerId,
                players: existingPlayers,
              })
            );

            // Broadcast to other players in this level room
            broadcastToRoom(
              room,
              {
                type: "player_joined",
                player: newPlayerData,
              },
              playerId
            );
            break;
          }

          case "player_outfit_update": {
            if (!currentRoomId || !rooms.has(currentRoomId)) return;
            const room = rooms.get(currentRoomId)!;
            const playerEntry = room.players.get(playerId);
            if (!playerEntry) return;

            if (msg.skin) playerEntry.data.skin = msg.skin;
            if (msg.hat !== undefined) playerEntry.data.hat = msg.hat;
            if (msg.costume !== undefined) playerEntry.data.costume = msg.costume;
            if (msg.neckwear !== undefined) playerEntry.data.neckwear = msg.neckwear;
            playerEntry.data.lastActive = Date.now();

            broadcastToRoom(
              room,
              {
                type: "player_outfit_updated",
                playerId,
                skin: playerEntry.data.skin,
                hat: playerEntry.data.hat,
                costume: playerEntry.data.costume,
                neckwear: playerEntry.data.neckwear,
              },
              playerId
            );
            break;
          }

          case "player_update": {
            if (!currentRoomId || !rooms.has(currentRoomId)) return;
            const room = rooms.get(currentRoomId)!;
            const playerEntry = room.players.get(playerId);
            if (!playerEntry) return;

            // Update state
            if (msg.position) playerEntry.data.position = msg.position;
            if (typeof msg.rotationY === "number") playerEntry.data.rotationY = msg.rotationY;
            if (typeof msg.isFlapping === "boolean") playerEntry.data.isFlapping = msg.isFlapping;
            if (typeof msg.isGrounded === "boolean") playerEntry.data.isGrounded = msg.isGrounded;
            if (typeof msg.speed === "number") playerEntry.data.speed = msg.speed;
            if (typeof msg.score === "number") playerEntry.data.score = msg.score;
            if (typeof msg.corns === "number") playerEntry.data.corns = msg.corns;
            if (typeof msg.checkpoint === "number") playerEntry.data.checkpoint = msg.checkpoint;
            if (typeof msg.isFinished === "boolean") playerEntry.data.isFinished = msg.isFinished;
            if (msg.finishTime) playerEntry.data.finishTime = msg.finishTime;
            playerEntry.data.lastActive = Date.now();

            // Broadcast to others in the room
            broadcastToRoom(
              room,
              {
                type: "player_updated",
                playerId,
                data: playerEntry.data,
              },
              playerId
            );
            break;
          }

          case "player_cluck": {
            if (!currentRoomId || !rooms.has(currentRoomId)) return;
            const room = rooms.get(currentRoomId)!;
            broadcastToRoom(
              room,
              {
                type: "player_clucked",
                playerId,
                position: msg.position,
              },
              playerId
            );
            break;
          }

          case "player_chat": {
            if (!currentRoomId || !rooms.has(currentRoomId)) return;
            const room = rooms.get(currentRoomId)!;
            const playerEntry = room.players.get(playerId);
            const senderName = playerEntry?.data.name || "Toyuq";
            broadcastToRoom(room, {
              type: "player_chatted",
              playerId,
              senderName,
              text: (msg.text || "").slice(0, 80),
              timestamp: Date.now(),
            });
            break;
          }

          case "switch_level":
          case "change_level": {
            if (!currentRoomId || !rooms.has(currentRoomId)) return;
            const oldRoom = rooms.get(currentRoomId)!;
            const playerEntry = oldRoom.players.get(playerId);
            if (!playerEntry) return;

            const baseRoomId = (msg.baseRoomId || currentRoomId.split(':')[0] || "arena").trim().toLowerCase();
            const newLevelId = msg.levelId || "level-1";
            const newCompositeRoomId = `${baseRoomId}:${newLevelId}`;
            const targetRoomName = msg.roomName || oldRoom.name || `Otaq #${baseRoomId}`;

            // Save player data
            const savedPlayerData: PlayerData = {
              ...playerEntry.data,
              position: [0, 2, 0],
              rotationY: 0,
              isFlapping: false,
              isGrounded: true,
              speed: 0,
              checkpoint: 0,
              isFinished: false,
              lastActive: Date.now(),
            };

            // 1. Leave old room without disturbing remaining players
            oldRoom.players.delete(playerId);
            if (oldRoom.players.size === 0) {
              rooms.delete(currentRoomId);
            } else {
              broadcastToRoom(oldRoom, {
                type: "player_left",
                playerId,
              });
            }

            // 2. Find or create new level room
            let newRoom = rooms.get(newCompositeRoomId);
            if (!newRoom) {
              newRoom = {
                id: newCompositeRoomId,
                name: targetRoomName,
                levelId: newLevelId,
                maxPlayers: 8,
                createdAt: Date.now(),
                players: new Map(),
              };
              rooms.set(newCompositeRoomId, newRoom);
            }

            // 3. Add player to new level room
            newRoom.players.set(playerId, { socket: ws, data: savedPlayerData });
            currentRoomId = newCompositeRoomId;

            // 4. Send list of existing players on this level to the transitioning player
            const existingPlayers: PlayerData[] = [];
            for (const [pId, p] of newRoom.players.entries()) {
              if (pId !== playerId) {
                existingPlayers.push(p.data);
              }
            }

            ws.send(
              JSON.stringify({
                type: "room_joined",
                roomId: newRoom.id,
                baseRoomId,
                roomName: newRoom.name,
                levelId: newRoom.levelId,
                selfId: playerId,
                players: existingPlayers,
              })
            );

            // 5. Notify existing players in this new level room
            broadcastToRoom(
              newRoom,
              {
                type: "player_joined",
                player: savedPlayerData,
              },
              playerId
            );
            break;
          }

          // WebRTC P2P Signaling Relay messages
          case "signal_offer": {
            if (!currentRoomId || !rooms.has(currentRoomId)) return;
            const room = rooms.get(currentRoomId)!;
            const targetPeer = room.players.get(msg.targetId);
            if (targetPeer && targetPeer.socket.readyState === WebSocket.OPEN) {
              targetPeer.socket.send(
                JSON.stringify({
                  type: "signal_offer",
                  senderId: playerId,
                  offer: msg.offer,
                })
              );
            }
            break;
          }

          case "signal_answer": {
            if (!currentRoomId || !rooms.has(currentRoomId)) return;
            const room = rooms.get(currentRoomId)!;
            const targetPeer = room.players.get(msg.targetId);
            if (targetPeer && targetPeer.socket.readyState === WebSocket.OPEN) {
              targetPeer.socket.send(
                JSON.stringify({
                  type: "signal_answer",
                  senderId: playerId,
                  answer: msg.answer,
                })
              );
            }
            break;
          }

          case "signal_ice_candidate": {
            if (!currentRoomId || !rooms.has(currentRoomId)) return;
            const room = rooms.get(currentRoomId)!;
            const targetPeer = room.players.get(msg.targetId);
            if (targetPeer && targetPeer.socket.readyState === WebSocket.OPEN) {
              targetPeer.socket.send(
                JSON.stringify({
                  type: "signal_ice_candidate",
                  senderId: playerId,
                  candidate: msg.candidate,
                })
              );
            }
            break;
          }

          case "leave_room": {
            if (currentRoomId && rooms.has(currentRoomId)) {
              const room = rooms.get(currentRoomId)!;
              room.players.delete(playerId);
              if (room.players.size === 0) {
                rooms.delete(currentRoomId);
              } else {
                broadcastToRoom(room, {
                  type: "player_left",
                  playerId,
                });
              }
              currentRoomId = null;
            }
            break;
          }
        }
      } catch (err) {
        console.error("WS error:", err);
      }
    });

    ws.on("close", () => {
      if (currentRoomId && rooms.has(currentRoomId)) {
        const room = rooms.get(currentRoomId)!;
        room.players.delete(playerId);
        if (room.players.size === 0) {
          rooms.delete(currentRoomId);
        } else {
          broadcastToRoom(room, {
            type: "player_left",
            playerId,
          });
        }
      }
    });
  });

  function broadcastToRoom(room: RoomData, payload: any, excludeId?: string) {
    const dataStr = JSON.stringify(payload);
    for (const [id, client] of room.players.entries()) {
      if (excludeId && id === excludeId) continue;
      if (client.socket.readyState === WebSocket.OPEN) {
        client.socket.send(dataStr);
      }
    }
  }

  // Vite middleware for development or static in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[Chicken Server] running on http://localhost:${PORT}`);
  });
}

startServer();
