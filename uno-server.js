'use strict';

/**
 * ═══════════════════════════════════════════════════════════════════
 *  UNO NO MERCY (Edición Expansión) — servidor
 * ═══════════════════════════════════════════════════════════════════
 *  Todo el juego vive en el namespace de Socket.io `/uno`: no comparte eventos,
 *  salas ni estado con Sequence ni con Golden Trivia Show.
 *
 *  Uso desde server.js:
 *      const unoIo = io.of('/uno');
 *      require('./uno-server')(unoIo);
 *
 *  Este archivo maneja salas, conexiones, bots con retardo y tiempos.
 *  Las reglas del juego están en uno-engine.js.
 *  El estado vive en memoria (si el servidor se reinicia, los clientes vuelven al menú).
 */

const os = require('os');
const crypto = require('crypto');
const E = require('./uno-engine');

const CFG = {
  BOT_MS: [900, 1700],       // pausa de los bots antes de jugar
  TURN_MS: 45000,            // tiempo de un jugador conectado (luego juega la máquina por él)
  TURN_AFK_MS: 8000,         // jugador desconectado
  ROOM_IDLE_MS: 3 * 60 * 60 * 1000,
  MAX_BOTS_SOLO: 5,
};

const AVATARS = ['🦊', '🐼', '🐸', '🐙', '🦄', '🐯', '🐵', '🐲', '👻', '🐨', '🦁', '🐧', '🐰', '🦉', '🐻', '🐶'];
const BOT_AVATARS = ['🤖', '👾', '🛸', '🧠', '🔮', '🎃', '🦾', '🚀'];
const BOT_NAMES = ['Robo-Rex', 'Chip', 'Nova', 'Pixel', 'Turbo', 'Glitch', 'Blaze', 'Byte'];

const rid = (n = 6) => crypto.randomBytes(n).toString('hex');
const rnd = (a, b) => a + Math.random() * (b - a);

function lanUrls() {
  const port = process.env.PORT || 3000;
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const i of list || []) if (i.family === 'IPv4' && !i.internal) out.push(`http://${i.address}:${port}`);
  }
  return out;
}

const strip = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

module.exports = function attachUno(unoIo) {
  const rooms = new Map();

  function newCode() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    for (let k = 0; k < 200; k++) {
      let c = '';
      for (let i = 0; i < 4; i++) c += A[Math.floor(Math.random() * A.length)];
      if (!rooms.has(c)) return c;
    }
    return rid(3).toUpperCase();
  }

  function newRoom(mode) {
    const room = {
      code: newCode(), mode, hostToken: rid(8), phase: 'lobby',
      players: [], hostSockets: new Set(),
      draw: [], discard: [], nextId: 0, totalCards: 0, dir: 1, cur: 0, color: 'R', pending: 0, top: null,
      prompt: null, cont: null, fx: [], hold: 0, log: [], winner: null, turnNo: 0,
      busyUntil: 0, sched: null, lastActive: Date.now(), autoTurn: -1, botStep: 0, turnEnds: 0, promptEnds: 0,
    };
    rooms.set(room.code, room);
    return room;
  }

  const humans = (room) => room.players.filter((p) => !p.bot);
  const isConnected = (p) => p.bot || p.sockets.size > 0;
  const takenAvatars = (room) => room.players.map((p) => p.avatar);

  function addPlayer(room, { name, avatar, bot }) {
    const p = {
      id: 'p' + rid(3), secret: bot ? null : rid(10), name, avatar, bot: !!bot,
      sockets: new Set(), connected: true,
      hand: [], alive: true, uno: false, coin: { used: false, armed: false, kind: null },
    };
    room.players.push(p);
    return p;
  }

  function addBot(room) {
    const usedNames = room.players.map((p) => p.name);
    const name = BOT_NAMES.find((n) => !usedNames.includes(n)) || 'Bot ' + (room.players.length + 1);
    const avatar = BOT_AVATARS.find((a) => !takenAvatars(room).includes(a)) || BOT_AVATARS[0];
    return addPlayer(room, { name, avatar, bot: true });
  }

  function cleanProfile(d, room) {
    const name = String((d && d.name) || '').replace(/\s+/g, ' ').trim().slice(0, 14);
    if (!name) return { error: 'Escribe tu nombre' };
    const avatar = AVATARS.includes(d.avatar) ? d.avatar : null;
    if (!avatar) return { error: 'Elige un avatar' };
    if (room) {
      if (room.players.some((p) => strip(p.name) === strip(name))) return { error: 'Ese nombre ya está en uso' };
      if (takenAvatars(room).includes(avatar)) return { error: 'Ese avatar ya lo tiene otro jugador' };
    }
    return { name, avatar };
  }

  /* ───────────── Difusión del estado ───────────── */

  function sockOf(id) { return unoIo.sockets.get(id); }

  function pubFor(room) {
    const now = Date.now();
    humans(room).forEach((p) => { p.connected = p.sockets.size > 0; });
    const pub = E.publicState(room);
    pub.busy = Math.max(0, room.busyUntil - now);
    pub.turnMs = room.phase === 'play' && !room.prompt && room.turnEnds > now && !room.players[room.cur].bot ? room.turnEnds - now : 0;
    if (room.prompt) pub.prompt.ms = Math.max(0, room.promptEnds - now);
    pub.hostCanStart = room.phase === 'lobby' && room.players.length >= E.CFG.MIN_PLAYERS;
    pub.max = E.CFG.MAX_PLAYERS;
    return pub;
  }

  function sendHand(room, p) {
    const st = E.privateState(room, p.id);
    p.sockets.forEach((id) => { const s = sockOf(id); if (s) s.emit('U:hand', st); });
  }

  function broadcast(room) {
    room.lastActive = Date.now();
    const fxs = room.fx; room.fx = [];
    if (room.hold > 0) room.busyUntil = Math.max(room.busyUntil, Date.now() + room.hold);
    room.hold = 0;
    // la ventana de decisión (Moneda de último segundo / Ruleta) empieza al publicarse, para que el contador llegue bien a los clientes
    if (room.prompt && room.promptRef !== room.prompt) { room.promptRef = room.prompt; room.promptEnds = Date.now() + room.prompt.ms; }
    unoIo.to(room.code).emit('U:pub', pubFor(room));
    humans(room).forEach((p) => sendHand(room, p));
    if (fxs.length) unoIo.to(room.code).emit('U:fx', fxs);
    schedule(room);
  }

  /* ───────────── Temporizadores: bots, tiempo de turno y decisiones ───────────── */

  function clearSched(room) {
    if (room.sched) clearTimeout(room.sched.timer);
    room.sched = null;
  }

  function schedule(room) {
    if (room.phase !== 'play') return clearSched(room);
    const now = Date.now();
    const busy = Math.max(0, room.busyUntil - now);
    const pr = room.prompt;
    let key, wait, fn;

    if (pr) {
      if (room.promptRef !== pr) { room.promptRef = pr; room.promptEnds = now + pr.ms; }
      const who = E.byId(room, pr.pid);
      key = 'P' + room.turnNo + pr.type + pr.pid + room.promptEnds;
      wait = who.bot ? busy + rnd(...CFG.BOT_MS) : Math.max(0, room.promptEnds - now);
      fn = () => {
        if (room.prompt !== pr) return;
        if (pr.type === 'mercy') E.answerMercy(room, pr.pid, false);
        else E.autoRoulette(room);
        broadcast(room);
      };
    } else {
      const cur = room.players[room.cur];
      const auto = cur.bot || room.autoTurn === room.turnNo;
      if (auto) {
        key = 'B' + room.turnNo + ':' + room.botStep;
        wait = busy + rnd(...CFG.BOT_MS);
      } else {
        key = 'H' + room.turnNo;
        wait = busy + (isConnected(cur) ? CFG.TURN_MS : CFG.TURN_AFK_MS);
      }
      fn = () => {
        if (room.phase !== 'play' || room.prompt || room.players[room.cur] !== cur) return;
        if (!cur.bot) room.autoTurn = room.turnNo;
        room.botStep++;
        let r = E.autoMove(room, cur.id);
        if (!r.ok) r = E.drawAction(room, cur.id);
        if (!r.ok) console.warn('[uno] autoMove falló:', r.error);
        if (!cur.bot && r.ok) room.fx.push({ t: 'timeout', pid: cur.id });
        broadcast(room);
      };
    }

    if (room.sched && room.sched.key === key) return; // mismo turno/decisión: no reiniciar el reloj
    clearSched(room);
    if (!pr) room.turnEnds = key[0] === 'H' ? now + wait : 0;
    room.sched = { key, timer: setTimeout(() => { room.sched = null; fn(); }, wait) };
  }

  /* ───────────── Sockets ───────────── */

  unoIo.on('connection', (socket) => {
    socket.data = { code: null, host: false, pid: null };
    const on = (ev, fn) => socket.on(ev, (d, ack) => {
      const cb = typeof ack === 'function' ? ack : (typeof d === 'function' ? d : () => {});
      const data = d && typeof d === 'object' ? d : {};
      try { fn(data, cb); } catch (e) { console.error('[uno]', ev, e); cb({ ok: false, error: 'Error del servidor' }); }
    });
    const ctx = () => {
      const room = rooms.get(socket.data.code);
      const player = room && socket.data.pid ? room.players.find((p) => p.id === socket.data.pid) : null;
      return { room, player };
    };
    const toast = (m) => socket.emit('toast', m);

    function attach(room, { isHost, player }) {
      detach(true);
      socket.join(room.code);
      socket.data = { code: room.code, host: !!isHost, pid: player ? player.id : null };
      if (isHost) room.hostSockets.add(socket.id);
      if (player) { player.sockets.add(socket.id); player.connected = true; }
    }
    function detach(silent) {
      const { room, player } = ctx();
      if (room) {
        room.hostSockets.delete(socket.id);
        if (player) player.sockets.delete(socket.id);
        socket.leave(room.code);
      }
      socket.data = { code: null, host: false, pid: null };
      if (room && !silent && rooms.has(room.code)) broadcast(room);
    }

    const hostRoom = () => { const { room } = ctx(); return room && socket.data.host ? room : null; };

    /* ── Salas ── */

    on('room:create', (d, ack) => {
      const mode = d.mode === 'solo' ? 'solo' : 'tv';
      let prof = null;
      if (mode === 'solo') {
        prof = cleanProfile(d.player || {}, null);
        if (prof.error) return ack({ ok: false, error: prof.error });
      }
      detach(true);
      const room = newRoom(mode);
      let player = null;
      if (prof) {
        player = addPlayer(room, prof);
        const nb = Math.max(1, Math.min(CFG.MAX_BOTS_SOLO, parseInt(d.bots, 10) || 1));
        for (let i = 0; i < nb; i++) addBot(room);
      }
      attach(room, { isHost: true, player });
      ack({
        ok: true, code: room.code, hostToken: room.hostToken, mode, lan: lanUrls(),
        playerId: player && player.id, secret: player && player.secret,
      });
      if (mode === 'solo') {
        E.start(room);
        broadcast(room);
      } else broadcast(room);
    });

    on('room:peek', (d, ack) => {
      const room = rooms.get(String(d.code || '').toUpperCase().trim());
      if (!room || room.mode !== 'tv') return ack({ ok: false, error: 'No existe una sala con ese código' });
      ack({
        ok: true, taken: takenAvatars(room), names: room.players.map((p) => p.name),
        full: room.players.length >= E.CFG.MAX_PLAYERS, started: room.phase !== 'lobby',
      });
    });

    on('room:resume', (d, ack) => {
      const room = rooms.get(String(d.code || '').toUpperCase().trim());
      if (!room) return ack({ ok: false, error: 'La sala ya no existe' });
      const isHost = !!d.hostToken && d.hostToken === room.hostToken;
      const player = d.secret ? room.players.find((p) => p.secret === d.secret) : null;
      if (!isHost && !player) return ack({ ok: false, error: 'Sesión no válida' });
      attach(room, { isHost, player });
      ack({ ok: true, code: room.code, mode: room.mode, isHost, playerId: player && player.id, lan: lanUrls() });
      broadcast(room);
    });

    on('player:join', (d, ack) => {
      const room = rooms.get(String(d.code || '').toUpperCase().trim());
      if (!room || room.mode !== 'tv') return ack({ ok: false, error: 'No existe una sala con ese código' });
      if (room.phase !== 'lobby') {
        // Partida en curso: solo se puede retomar el lugar de alguien desconectado con el mismo nombre.
        const same = room.players.find((p) => !p.bot && strip(p.name) === strip(d.name) && !isConnected(p));
        if (same) {
          attach(room, { isHost: false, player: same });
          ack({ ok: true, playerId: same.id, secret: same.secret, code: room.code });
          return broadcast(room);
        }
        return ack({ ok: false, error: 'La partida ya comenzó' });
      }
      if (room.players.length >= E.CFG.MAX_PLAYERS) return ack({ ok: false, error: 'La sala está llena (10/10)' });
      const prof = cleanProfile(d, room);
      if (prof.error) return ack({ ok: false, error: prof.error });
      const p = addPlayer(room, prof);
      attach(room, { isHost: false, player: p });
      ack({ ok: true, playerId: p.id, secret: p.secret, code: room.code });
      return broadcast(room);
    });

    on('room:leave', () => {
      const { room, player } = ctx();
      if (!room) return;
      if (player && room.phase === 'lobby' && !socket.data.host) room.players = room.players.filter((p) => p.id !== player.id);
      detach();
    });

    on('room:close', () => {
      const room = hostRoom();
      if (!room) return;
      clearSched(room);
      unoIo.to(room.code).emit('room:closed');
      unoIo.in(room.code).socketsLeave(room.code);
      rooms.delete(room.code);
      socket.data = { code: null, host: false, pid: null };
    });

    /* ── Controles de la pantalla principal ── */

    on('host:addBot', (d, ack) => {
      const room = hostRoom();
      if (!room || room.phase !== 'lobby' || room.mode !== 'tv') return ack({ ok: false });
      if (room.players.length >= E.CFG.MAX_PLAYERS) return ack({ ok: false, error: 'La sala está llena' });
      addBot(room);
      ack({ ok: true });
      broadcast(room);
    });

    on('host:kick', (d, ack) => {
      const room = hostRoom();
      if (!room || room.phase !== 'lobby' || room.mode !== 'tv') return ack({ ok: false });
      const p = room.players.find((x) => x.id === d.id);
      if (!p) return ack({ ok: false });
      p.sockets.forEach((id) => { const s = sockOf(id); if (s) { s.emit('kicked'); s.leave(room.code); s.data = { code: null, host: false, pid: null }; } });
      room.players = room.players.filter((x) => x.id !== p.id);
      ack({ ok: true });
      broadcast(room);
    });

    on('host:start', (d, ack) => {
      const room = hostRoom();
      if (!room || room.phase !== 'lobby') return ack({ ok: false });
      const r = E.start(room);
      if (!r.ok) return ack(r);
      ack({ ok: true });
      broadcast(room);
    });

    /** Revancha: misma gente, mazo nuevo (los desconectados se quedan fuera). */
    on('host:again', (d, ack) => {
      const room = hostRoom();
      if (!room || room.phase !== 'over') return ack({ ok: false });
      clearSched(room);
      room.players = room.players.filter((p) => p.bot || isConnected(p));
      room.busyUntil = 0; room.autoTurn = -1;
      const r = E.start(room);
      if (!r.ok) { room.phase = 'lobby'; ack({ ok: true, lobby: true }); return broadcast(room); }
      ack({ ok: true });
      return broadcast(room);
    });

    /* ── Acciones de los jugadores ── */

    const busyMsg = (room) => (Date.now() < room.busyUntil ? 'Espera un momento…' : null);

    on('play', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player) return ack({ ok: false, error: 'No estás en la partida' });
      const b = busyMsg(room); if (b) return ack({ ok: false, error: b });
      const r = E.play(room, player.id, { id: d.id, color: d.color, target: d.target });
      ack(r);
      if (r.ok) broadcast(room);
    });

    on('draw', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player) return ack({ ok: false });
      const b = busyMsg(room); if (b) return ack({ ok: false, error: b });
      const r = E.drawAction(room, player.id);
      ack(r);
      if (r.ok) broadcast(room);
    });

    on('uno', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player) return ack({ ok: false });
      const r = E.pressUno(room, player.id);
      ack(r);
      if (r.ok) broadcast(room);
    });

    on('coin', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player) return ack({ ok: false });
      const kind = ['piedad', 'x2', 'x2off'].includes(d.kind) ? d.kind : '';
      if (kind && room.prompt == null) { const b = busyMsg(room); if (b && kind === 'piedad') return ack({ ok: false, error: b }); }
      const r = E.useCoin(room, player.id, kind);
      ack(r);
      if (r.ok) broadcast(room);
    });

    on('mercy', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player) return ack({ ok: false });
      const r = E.answerMercy(room, player.id, !!d.use);
      ack(r);
      if (r.ok) broadcast(room);
    });

    on('roulette', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player) return ack({ ok: false });
      const r = E.rouletteColor(room, player.id, d.color);
      ack(r);
      if (r.ok) broadcast(room);
    });

    socket.on('disconnect', () => detach());
  });

  /* ───────────── Limpieza de salas abandonadas ───────────── */

  const sweeper = setInterval(() => {
    const now = Date.now();
    for (const [code, room] of rooms) {
      const empty = !room.hostSockets.size && !humans(room).some(isConnected);
      if (empty && now - room.lastActive > CFG.ROOM_IDLE_MS) { clearSched(room); rooms.delete(code); }
    }
  }, 10 * 60 * 1000);
  if (sweeper.unref) sweeper.unref();

  return { rooms, CFG, E, broadcast };
};
