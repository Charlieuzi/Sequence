'use strict';

/**
 * ═══════════════════════════════════════════════════════════════════
 *  ¡BASTA! CAÓTICO — servidor
 * ═══════════════════════════════════════════════════════════════════
 *  Todo el juego vive en el namespace de Socket.io `/basta`: no comparte eventos,
 *  salas ni estado con Sequence, Golden Trivia Show ni UNO.
 *
 *  Uso desde server.js:
 *      const bastaIo = io.of('/basta');
 *      require('./basta-server')(bastaIo);
 *
 *  Fases de una ronda:  intro (ruleta + categorías + evento) → write (escritura, ¡BASTA!,
 *  sabotajes) → lock (¡Tiempo!) → tribunal (5 categorías: votación + veredicto) → scores.
 *  Tras la última ronda: over (podio).
 *  El estado vive en memoria (si el servidor se reinicia, los clientes vuelven al menú).
 */

const os = require('os');
const crypto = require('crypto');
const E = require('./basta-engine');

const CFG = E.CFG;
const ROOM_IDLE_MS = 3 * 60 * 60 * 1000;

const AVATARS = ['🦊', '🐼', '🐸', '🐙', '🦄', '🐯', '🐵', '🐲', '👻', '🐨', '🦁', '🐧', '🐰', '🦉', '🐻', '🐶'];

const rid = (n = 6) => crypto.randomBytes(n).toString('hex');

function lanUrls() {
  const port = process.env.PORT || 3000;
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const i of list || []) if (i.family === 'IPv4' && !i.internal) out.push(`http://${i.address}:${port}`);
  }
  return out;
}

const strip = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

module.exports = function attachBasta(bastaIo) {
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
      rounds: CFG.DEFAULT_ROUNDS, opts: { strictFunny: false },
      n: 0, round: null, phaseEnds: 0, phaseTotal: 0, timers: {}, lastActive: Date.now(), soft: null,
      letterBag: [], usedLetters: [], pools: null, eventBag: [], lastEvent: null,
    };
    E.newGame(room);
    rooms.set(room.code, room);
    return room;
  }

  const isConnected = (p) => p.sockets.size > 0;
  const takenAvatars = (room) => room.players.map((p) => p.avatar);

  function addPlayer(room, { name, avatar }) {
    const p = { id: 'p' + rid(3), secret: rid(10), name, avatar, sockets: new Set(), connected: true, score: 0, seat: room.players.length };
    room.players.push(p);
    return p;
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

  /* ───────────── Temporizadores de la sala ───────────── */

  function after(room, key, ms, fn) {
    if (room.timers[key]) clearTimeout(room.timers[key]);
    room.timers[key] = setTimeout(() => {
      delete room.timers[key];
      try { fn(); } catch (e) { console.error('[basta] timer', key, e); }
    }, Math.max(0, ms));
  }
  function clearTimers(room) {
    Object.values(room.timers).forEach(clearTimeout);
    room.timers = {};
    if (room.soft) { clearTimeout(room.soft); room.soft = null; }
  }
  function setPhase(room, phase, ms) {
    room.phase = phase;
    room.phaseTotal = ms || 0;
    room.phaseEnds = ms ? Date.now() + ms : 0;
  }

  /* ───────────── Estado público y privado ───────────── */

  const eligibleVoters = (room, ownerId) => room.players.filter((p) => p.id !== ownerId && isConnected(p));

  function publicState(room) {
    const now = Date.now();
    room.players.forEach((p) => { p.connected = isConnected(p); });
    const r = room.round;
    const inRound = r && room.phase !== 'lobby';
    const pub = {
      code: room.code, mode: room.mode, phase: room.phase, rounds: room.rounds, n: room.n,
      roundOpts: CFG.ROUNDS, opts: room.opts, max: CFG.MAX_PLAYERS,
      hostCanStart: room.phase === 'lobby' && room.players.length >= CFG.MIN_PLAYERS,
      ms: room.phaseEnds ? Math.max(0, room.phaseEnds - now) : 0, total: room.phaseTotal,
      usedLetters: room.usedLetters.slice(),
      players: room.players.map((p) => {
        const o = { id: p.id, name: p.name, avatar: p.avatar, seat: p.seat, connected: p.connected, score: p.score };
        if (inRound) {
          o.delta = r.delta[p.id] || 0;
          o.locked = r.locked.has(p.id);
          if (room.phase === 'write' || room.phase === 'lock') {
            o.filled = E.countFilled(r.answers[p.id], r.cats, r.letter, room.opts);
            const f = r.fx[p.id];
            o.frozen = f.freezeUntil > now; o.quake = f.quakeUntil > now; o.dirty = f.dirty;
          }
        }
        return o;
      }),
    };
    if (inRound) {
      pub.letter = r.letter;
      pub.cats = r.cats.map((c) => ({ id: c.id, name: c.name, kind: c.kind }));
      pub.event = r.event;
      pub.swapped = r.swapped;
      pub.bonus = r.soloBonus || 0;
      pub.bastaBy = r.bastaBy || null;
      pub.writeMs = r.deadline ? Math.max(0, r.deadline - now) : 0;
      if (room.phase === 'tribunal' && r.tri) {
        const t = r.tri;
        pub.tri = {
          idx: t.idx, stage: t.stage, cat: pub.cats[t.idx], double: t.double,
          items: t.items.map((it) => {
            const o = { pid: it.pid, text: it.text, state: it.state };
            if (it.state === 'vote') {
              o.need = t.voters.filter((v) => v !== it.pid).length;
              o.voted = Object.keys(it.votes).length;
            }
            if (t.stage === 'result') { o.acc = it.acc; o.rej = it.rej; o.accepted = it.accepted; o.pts = it.pts; o.kind = it.kind; }
            return o;
          }),
        };
      }
    }
    return pub;
  }

  function privateState(room, p) {
    const now = Date.now();
    const r = room.round;
    const o = { pid: p.id, phase: room.phase, n: room.n, tri: r && r.tri ? r.tri.idx : -1 };
    if (r && room.phase !== 'lobby') {
      const f = r.fx[p.id];
      const pw = r.power[p.id];
      o.answers = r.answers[p.id].slice();
      o.power = room.mode === 'solo' || !pw ? null : { type: pw.type, used: pw.used };
      o.freezeMs = Math.max(0, f.freezeUntil - now);
      o.quakeMs = Math.max(0, f.quakeUntil - now);
      o.dirty = f.dirty;
      o.locked = r.locked.has(p.id);
      o.canBasta = canBasta(room, p);
      if (room.phase === 'tribunal' && r.tri) {
        o.votes = {};
        r.tri.items.forEach((it) => { if (it.votes[p.id] != null) o.votes[it.pid] = it.votes[p.id]; });
      }
    }
    return o;
  }

  function broadcast(room) {
    room.lastActive = Date.now();
    if (room.soft) { clearTimeout(room.soft); room.soft = null; }
    const fx = room.fx || []; room.fx = [];
    bastaIo.to(room.code).emit('B:pub', publicState(room));
    room.players.forEach((p) => {
      const st = privateState(room, p);
      p.sockets.forEach((id) => { const s = bastaIo.sockets.get(id); if (s) s.emit('B:me', st); });
    });
    if (fx.length) bastaIo.to(room.code).emit('B:fx', fx);
  }
  /** Para cambios muy frecuentes (progreso de escritura): junta varios en una sola difusión. */
  function softBroadcast(room) {
    if (room.soft) return;
    room.soft = setTimeout(() => { room.soft = null; broadcast(room); }, 90);
  }
  const pushFx = (room, f) => { (room.fx = room.fx || []).push(f); };

  /* ───────────── Flujo de la partida ───────────── */

  function startGame(room) {
    clearTimers(room);
    E.newGame(room);
    room.players.forEach((p) => { p.score = 0; });
    room.n = 0; room.round = null;
    nextRound(room);
  }

  function nextRound(room) {
    room.n++;
    const pick = E.pickRound(room);
    const r = room.round = {
      n: room.n, letter: pick.letter, cats: pick.cats, event: pick.event, swapped: -1,
      answers: {}, lastEdit: {}, power: {}, fx: {}, locked: new Set(), delta: {},
      startAt: 0, deadline: 0, bastaBy: null, tri: null, soloBonus: 0,
    };
    room.players.forEach((p) => {
      r.answers[p.id] = ['', '', '', '', ''];
      r.fx[p.id] = { freezeUntil: 0, quakeUntil: 0, dirty: 0 };
      r.power[p.id] = { type: E.randomPower(), used: false };
      r.delta[p.id] = 0;
    });
    setPhase(room, 'intro', CFG.INTRO_MS);
    pushFx(room, { t: 'intro', n: room.n });
    after(room, 'phase', CFG.INTRO_MS, () => beginWrite(room));
    broadcast(room);
  }

  function beginWrite(room) {
    const r = room.round, now = Date.now();
    const dur = r.event.id === 'relampago' ? CFG.RELAMPAGO_MS : (room.mode === 'solo' ? CFG.SOLO_MS : CFG.WRITE_MS);
    r.startAt = now; r.deadline = now + dur;
    setPhase(room, 'write', dur);
    pushFx(room, { t: 'write', event: r.event.id });
    after(room, 'phase', dur, () => endWrite(room));
    if (r.event.id === 'cambio') after(room, 'swap', CFG.CAMBIO_AT_MS, () => swapCategory(room));
    broadcast(room);
  }

  /** Cambio Sorpresa: la 4.ª categoría se cambia por otra del mismo tipo y se borra lo escrito en ella. */
  function swapCategory(room) {
    const r = room.round;
    if (room.phase !== 'write' || r.bastaBy) return;
    const i = 3, old = r.cats[i], nu = E.replacementFor(room, r.cats, i);
    r.cats[i] = nu; r.swapped = i;
    room.players.forEach((p) => { r.answers[p.id][i] = ''; if (r.lastEdit[p.id] === i) delete r.lastEdit[p.id]; });
    pushFx(room, { t: 'catChange', i, from: old.name, to: nu.name });
    broadcast(room);
  }

  const allValid = (room, p) => {
    const r = room.round;
    return E.countFilled(r.answers[p.id], r.cats, r.letter, room.opts) === 5;
  };
  const canBasta = (room, p) => {
    const r = room.round;
    return room.phase === 'write' && !r.bastaBy && r.event.id !== 'relampago' && !r.locked.has(p.id) && allValid(room, p);
  };

  function pressBasta(room, p) {
    const r = room.round, now = Date.now();
    if (room.phase !== 'write') return { ok: false, error: 'Aún no se puede' };
    if (r.event.id === 'relampago') return { ok: false, error: 'En la Ronda Relámpago no hay ¡BASTA!' };
    if (r.bastaBy) return { ok: false, error: 'Ya cantaron ¡BASTA!' };
    if (r.locked.has(p.id)) return { ok: false, error: 'Ya terminaste' };
    if (!allValid(room, p)) return { ok: false, error: `Completa las 5 con la letra ${r.letter}` };
    r.bastaBy = p.id; r.locked.add(p.id);
    pushFx(room, { t: 'basta', pid: p.id });
    if (room.mode === 'solo') {
      // Contrarreloj: terminar antes da bonus de tiempo
      r.soloBonus = Math.floor(Math.max(0, r.deadline - now) / 1000) * CFG.SOLO_BONUS_PER_SEC;
      endWrite(room);
      return { ok: true };
    }
    r.deadline = Math.min(r.deadline, now + CFG.BASTA_MS);
    setPhase(room, 'write', r.deadline - now);
    after(room, 'phase', r.deadline - now, () => endWrite(room));
    broadcast(room);
    return { ok: true };
  }

  function endWrite(room) {
    const r = room.round;
    if (room.phase !== 'write') return;
    if (room.timers.swap) { clearTimeout(room.timers.swap); delete room.timers.swap; }
    room.players.forEach((p) => r.locked.add(p.id));
    room.lockAt = Date.now();
    setPhase(room, 'lock', CFG.LOCK_MS);
    pushFx(room, { t: 'lock' });
    after(room, 'phase', CFG.LOCK_MS, () => beginTribunal(room, 0));
    broadcast(room);
  }

  function beginTribunal(room, idx) {
    const r = room.round, cat = r.cats[idx];
    const items = room.players.map((p) => {
      const text = String(r.answers[p.id][idx] || '').trim();
      const state = !text ? 'empty' : (E.letterOk(text, r.letter, cat.kind, room.opts) ? 'vote' : 'bad');
      return { pid: p.id, text, state, votes: {}, acc: 0, rej: 0, accepted: false, pts: 0, kind: '' };
    });
    const voters = room.mode === 'solo' ? [] : room.players.filter(isConnected).map((p) => p.id);
    r.tri = { idx, stage: 'vote', items, voters, double: r.event.id === 'doble' && idx === 4 };
    const voteable = items.some((it) => it.state === 'vote' && voters.some((v) => v !== it.pid));
    pushFx(room, { t: 'cat', idx });
    if (!voteable) { finishVote(room); return; }
    setPhase(room, 'tribunal', CFG.VOTE_MS);
    after(room, 'phase', CFG.VOTE_MS, () => finishVote(room));
    broadcast(room);
  }

  /** ¿Ya votaron todos los que pueden votar? */
  function votesComplete(room) {
    const t = room.round.tri;
    return t.items.every((it) => it.state !== 'vote' || eligibleVoters(room, it.pid).every((v) => it.votes[v.id] != null));
  }

  function finishVote(room) {
    const r = room.round, t = r && r.tri;
    if (!t || t.stage !== 'vote') return;
    t.items.forEach((it) => {
      if (it.state !== 'vote') return;
      Object.values(it.votes).forEach((v) => { if (v) it.acc++; else it.rej++; });
      it.accepted = room.mode === 'solo' ? true : E.verdict(it.acc, it.rej);
    });
    const res = E.scoreCategory(t.items, { mult: t.double ? CFG.DOUBLE_MULT : 1, emptyPenalty: t.double ? CFG.DOUBLE_EMPTY : 0 });
    res.forEach((x) => {
      const it = t.items.find((i) => i.pid === x.pid), p = room.players.find((q) => q.id === x.pid);
      it.pts = x.pts; it.kind = x.kind;
      p.score += x.pts; r.delta[x.pid] = (r.delta[x.pid] || 0) + x.pts;
    });
    t.stage = 'result';
    const ms = room.mode === 'solo' ? CFG.SOLO_RESULT_MS : CFG.RESULT_MS;
    setPhase(room, 'tribunal', ms);
    pushFx(room, { t: 'verdict', idx: t.idx });
    after(room, 'phase', ms, () => (t.idx < 4 ? beginTribunal(room, t.idx + 1) : beginScores(room)));
    broadcast(room);
  }

  function beginScores(room) {
    const r = room.round;
    if (r.soloBonus) {
      const p = room.players[0];
      p.score += r.soloBonus; r.delta[p.id] = (r.delta[p.id] || 0) + r.soloBonus;
    }
    const last = room.n >= room.rounds;
    setPhase(room, 'scores', CFG.SCORES_MS);
    pushFx(room, { t: 'scores', last });
    after(room, 'phase', CFG.SCORES_MS, () => (last ? finish(room) : nextRound(room)));
    broadcast(room);
  }

  function finish(room) {
    clearTimers(room);
    setPhase(room, 'over', 0);
    const top = Math.max(...room.players.map((p) => p.score));
    pushFx(room, { t: 'win', pids: room.players.filter((p) => p.score === top).map((p) => p.id) });
    broadcast(room);
  }

  /** El anfitrión adelanta una pausa (veredicto, votación o marcador). */
  function skip(room) {
    if (room.phase === 'tribunal') {
      const t = room.round.tri;
      if (t.stage === 'vote') finishVote(room);
      else { clearTimeout(room.timers.phase); delete room.timers.phase; if (t.idx < 4) beginTribunal(room, t.idx + 1); else beginScores(room); }
    } else if (room.phase === 'scores') {
      clearTimeout(room.timers.phase); delete room.timers.phase;
      if (room.n >= room.rounds) finish(room); else nextRound(room);
    }
  }

  /* ───────────── Sockets ───────────── */

  bastaIo.on('connection', (socket) => {
    socket.data = { code: null, host: false, pid: null };
    const on = (ev, fn) => socket.on(ev, (d, ack) => {
      const cb = typeof ack === 'function' ? ack : (typeof d === 'function' ? d : () => {});
      const data = d && typeof d === 'object' ? d : {};
      try { fn(data, cb); } catch (e) { console.error('[basta]', ev, e); cb({ ok: false, error: 'Error del servidor' }); }
    });
    const ctx = () => {
      const room = rooms.get(socket.data.code);
      const player = room && socket.data.pid ? room.players.find((p) => p.id === socket.data.pid) : null;
      return { room, player };
    };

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
      if (room && !silent && rooms.has(room.code)) {
        // si alguien se desconecta en plena votación, puede que ya no falte nadie por votar
        if (room.phase === 'tribunal' && room.round.tri && room.round.tri.stage === 'vote' && votesComplete(room)) finishVote(room);
        else broadcast(room);
      }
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
      const rd = parseInt(d.rounds, 10);
      if (CFG.ROUNDS.includes(rd)) room.rounds = rd;
      let player = null;
      if (prof) player = addPlayer(room, prof);
      attach(room, { isHost: true, player });
      ack({ ok: true, code: room.code, hostToken: room.hostToken, mode, lan: lanUrls(), playerId: player && player.id, secret: player && player.secret });
      if (mode === 'solo') startGame(room);
      else broadcast(room);
    });

    on('room:peek', (d, ack) => {
      const room = rooms.get(String(d.code || '').toUpperCase().trim());
      if (!room || room.mode !== 'tv') return ack({ ok: false, error: 'No existe una sala con ese código' });
      ack({ ok: true, taken: takenAvatars(room), names: room.players.map((p) => p.name), full: room.players.length >= CFG.MAX_PLAYERS, started: room.phase !== 'lobby' });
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
        const same = room.players.find((p) => strip(p.name) === strip(d.name) && !isConnected(p));
        if (same) {
          attach(room, { isHost: false, player: same });
          ack({ ok: true, playerId: same.id, secret: same.secret, code: room.code });
          return broadcast(room);
        }
        return ack({ ok: false, error: 'La partida ya comenzó' });
      }
      if (room.players.length >= CFG.MAX_PLAYERS) return ack({ ok: false, error: 'La sala está llena (10/10)' });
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
      if (player && room.phase === 'lobby' && !socket.data.host) {
        room.players = room.players.filter((p) => p.id !== player.id);
        room.players.forEach((p, i) => { p.seat = i; });
      }
      detach();
    });

    on('room:close', () => {
      const room = hostRoom();
      if (!room) return;
      clearTimers(room);
      bastaIo.to(room.code).emit('room:closed');
      bastaIo.in(room.code).socketsLeave(room.code);
      rooms.delete(room.code);
      socket.data = { code: null, host: false, pid: null };
    });

    /* ── Controles de la pantalla principal ── */

    on('host:rounds', (d, ack) => {
      const room = hostRoom();
      const n = parseInt(d.rounds, 10);
      if (!room || room.phase !== 'lobby' || !CFG.ROUNDS.includes(n)) return ack({ ok: false });
      room.rounds = n; ack({ ok: true }); broadcast(room);
    });

    on('host:opt', (d, ack) => {
      const room = hostRoom();
      if (!room || room.phase !== 'lobby') return ack({ ok: false });
      room.opts.strictFunny = !!d.strictFunny; ack({ ok: true }); broadcast(room);
    });

    on('host:kick', (d, ack) => {
      const room = hostRoom();
      if (!room || room.phase !== 'lobby' || room.mode !== 'tv') return ack({ ok: false });
      const p = room.players.find((x) => x.id === d.id);
      if (!p) return ack({ ok: false });
      p.sockets.forEach((id) => { const s = bastaIo.sockets.get(id); if (s) { s.emit('kicked'); s.leave(room.code); s.data = { code: null, host: false, pid: null }; } });
      room.players = room.players.filter((x) => x.id !== p.id);
      room.players.forEach((x, i) => { x.seat = i; });
      ack({ ok: true });
      broadcast(room);
    });

    on('host:start', (d, ack) => {
      const room = hostRoom();
      if (!room || room.phase !== 'lobby') return ack({ ok: false });
      if (room.players.length < CFG.MIN_PLAYERS) return ack({ ok: false, error: 'Se necesitan al menos 2 jugadores' });
      ack({ ok: true });
      startGame(room);
    });

    on('host:skip', (d, ack) => {
      const room = hostRoom();
      if (!room) return ack({ ok: false });
      ack({ ok: true });
      skip(room);
    });

    /** Jugar otra vez: misma gente (los desconectados se quedan fuera), todo desde cero. */
    on('host:again', (d, ack) => {
      const room = hostRoom();
      if (!room || room.phase !== 'over') return ack({ ok: false });
      if (room.mode === 'tv') {
        room.players = room.players.filter(isConnected);
        room.players.forEach((p, i) => { p.seat = i; });
        if (room.players.length < CFG.MIN_PLAYERS) { clearTimers(room); setPhase(room, 'lobby', 0); room.round = null; room.n = 0; ack({ ok: true, lobby: true }); return broadcast(room); }
      }
      ack({ ok: true });
      return startGame(room);
    });

    /* ── Acciones de los jugadores ── */

    /** Texto de una categoría. Se acepta hasta un instante después del «¡Tiempo!» por la latencia. */
    on('answer', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player || !room.round) return ack({ ok: false });
      const r = room.round, i = parseInt(d.i, 10), now = Date.now();
      const open = room.phase === 'write' || (room.phase === 'lock' && now - room.lockAt < 700);
      if (!open || !(i >= 0 && i < 5)) return ack({ ok: false });
      const f = r.fx[player.id];
      if (f.freezeUntil > now) return ack({ ok: false, error: 'Congelado' });
      if (r.locked.has(player.id) && room.phase === 'write') return ack({ ok: false });
      const text = String(d.text == null ? '' : d.text).replace(/\s+/g, ' ').slice(0, CFG.MAX_LEN);
      const before = E.countFilled(r.answers[player.id], r.cats, r.letter, room.opts);
      r.answers[player.id][i] = text;
      r.lastEdit[player.id] = i;
      ack({ ok: true });
      if (E.countFilled(r.answers[player.id], r.cats, r.letter, room.opts) !== before) softBroadcast(room);
    });

    on('basta', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player || !room.round) return ack({ ok: false });
      ack(pressBasta(room, player));
    });

    /** Lanza el sabotaje de la ronda contra un rival. */
    on('sabotage', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player || !room.round || room.mode === 'solo') return ack({ ok: false });
      const r = room.round, now = Date.now();
      if (room.phase !== 'write') return ack({ ok: false, error: 'Solo durante la escritura' });
      const pw = r.power[player.id];
      if (!pw || pw.used) return ack({ ok: false, error: 'Ya usaste tu sabotaje' });
      if (r.locked.has(player.id)) return ack({ ok: false, error: 'Ya terminaste' });
      const target = room.players.find((p) => p.id === d.target);
      if (!target || target.id === player.id) return ack({ ok: false, error: 'Elige a un rival' });
      if (r.locked.has(target.id)) return ack({ ok: false, error: `${target.name} ya terminó` });
      const f = r.fx[target.id];
      const hit = { t: 'sabotage', kind: pw.type, from: player.id, to: target.id };
      if (pw.type === 'freeze') { f.freezeUntil = now + CFG.FREEZE_MS; hit.ms = CFG.FREEZE_MS; }
      else if (pw.type === 'quake') { f.quakeUntil = now + CFG.QUAKE_MS; hit.ms = CFG.QUAKE_MS; }
      else if (pw.type === 'dirty') { f.dirty = CFG.DIRTY_N; hit.n = CFG.DIRTY_N; }
      else if (pw.type === 'eraser') {
        const arr = r.answers[target.id];
        let i = r.lastEdit[target.id];
        if (i == null || !arr[i]) { i = -1; for (let k = 4; k >= 0; k--) if (arr[k]) { i = k; break; } }
        if (i >= 0) { arr[i] = ''; hit.i = i; } else hit.miss = true;
      }
      pw.used = true;
      pushFx(room, hit);
      ack({ ok: true });
      broadcast(room);
    });

    /** El rival limpió una mancha de Pantalla Sucia. */
    on('clean', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player || !room.round) return ack({ ok: false });
      const f = room.round.fx[player.id];
      if (f.dirty > 0) { f.dirty--; ack({ ok: true }); if (f.dirty === 0) softBroadcast(room); } else ack({ ok: true });
    });

    on('vote', (d, ack) => {
      const { room, player } = ctx();
      if (!room || !player || room.phase !== 'tribunal' || room.mode === 'solo') return ack({ ok: false });
      const t = room.round.tri;
      if (!t || t.stage !== 'vote') return ack({ ok: false, error: 'La votación terminó' });
      const it = t.items.find((x) => x.pid === d.pid);
      if (!it || it.state !== 'vote' || it.pid === player.id) return ack({ ok: false });
      it.votes[player.id] = !!d.ok;
      ack({ ok: true });
      if (votesComplete(room)) finishVote(room); else softBroadcast(room);
    });

    socket.on('disconnect', () => detach());
  });

  /* ───────────── Limpieza de salas abandonadas ───────────── */

  const sweeper = setInterval(() => {
    const now = Date.now();
    for (const [code, room] of rooms) {
      const empty = !room.hostSockets.size && !room.players.some(isConnected);
      if (empty && now - room.lastActive > ROOM_IDLE_MS) { clearTimers(room); rooms.delete(code); }
    }
  }, 10 * 60 * 1000);
  if (sweeper.unref) sweeper.unref();

  return { rooms, CFG, E, broadcast };
};
