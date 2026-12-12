'use strict';

/**
 * ═══════════════════════════════════════════════════════════════════
 *  GOLDEN TRIVIA SHOW — lógica del servidor
 * ═══════════════════════════════════════════════════════════════════
 *  Todo el juego vive en el namespace de Socket.io `/trivia`, así que
 *  jamás comparte eventos, salas ni estado con Sequence.
 *
 *  Uso desde server.js:
 *      const triviaIo = io.of('/trivia');
 *      require('./trivia-server')(triviaIo);
 *
 *  El estado de las salas vive en memoria (se pierde si el servidor se
 *  reinicia; los clientes lo detectan y vuelven al menú).
 */

const os = require('os');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

/**
 * Banco = trivia-questions.js + todo paquete `trivia-questions-*.js` de esta carpeta
 * (ej. trivia-questions-disney.js). Para agregar o quitar un paquete basta con
 * añadir o borrar su archivo; un paquete con errores se omite sin tumbar el servidor.
 */
function loadQuestionBank() {
  let all = [].concat(require('./trivia-questions'));
  fs.readdirSync(__dirname)
    .filter((f) => /^trivia-questions-.+\.js$/.test(f))
    .sort()
    .forEach((f) => {
      try {
        const pack = require(path.join(__dirname, f));
        if (!Array.isArray(pack)) throw new Error('debe exportar un arreglo de preguntas');
        all = all.concat(pack);
        console.log(`[trivia] Paquete cargado: ${f} (${pack.length} preguntas)`);
      } catch (err) {
        console.warn(`[trivia] Paquete ${f} omitido: ${err.message}`);
      }
    });
  return all;
}

const RAW_QUESTIONS = loadQuestionBank();

/* ═══════════════════════ CONFIGURACIÓN ═══════════════════════ */

const CFG = Object.freeze({
  MAX_PLAYERS: 8,
  START_BARS: 20,            // 20 lingotes × $50,000 = $1,000,000
  BAR_VALUE: 50000,
  CATEGORY_MS: 15000,        // Fase A
  CAT_RESULT_MS: 3800,       // anuncio de la categoría ganadora
  BET_MS: 45000,             // Fase B
  BONUS_INTRO_MS: 4200,
  BONUS_MS: 15000,
  BONUS_REVEAL_MS: 11000,
  LOCK_MS: 1200,             // pausa corta cuando todos ya votaron / confirmaron
  SHUFFLE_OPTIONS: true,     // baraja las opciones de cada pregunta en cada partida
  ROOM_IDLE_MS: 45 * 60 * 1000,
});

const COLORS = ['#ff4d6d', '#27e6ff', '#ffd23f', '#5dff7a', '#b565ff', '#ff9a3d', '#ff6bd6', '#3dffc8'];
const WILDCARDS = ['descarte', 'seguro', 'rompe', 'espia', 'rescate', 'maestra', 'ladrona'];
const OPTIONS_BY_LEVEL = { facil: 4, medio: 3, final: 2, bonus: 4 };

const LIMITS = Object.freeze({ MIN_ROUNDS: 4, MAX_ROUNDS: 30, MAX_BONUS: 8, DEFAULT_ROUNDS: 8, DEFAULT_BONUS: 2 });

const clampInt = (v, min, max, def) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};

/** Cuántas rondas son fáciles, medias y finales (con 8 rondas: 4 · 3 · 1, como siempre). */
function levelPlan(rounds) {
  const final = rounds >= 24 ? 3 : rounds >= 14 ? 2 : 1;
  const facil = Math.round(rounds / 2);
  return { facil, medio: rounds - facil - final, final };
}

/** Después de qué rondas entra cada bonus (con 8 rondas y 2 bonus: tras la 3 y la 6, como siempre). */
function bonusSlots(rounds, bonus) {
  const slots = [];
  for (let k = 1; k <= bonus; k++) {
    let at = Math.round((k * (rounds + 1)) / (bonus + 1));
    const prev = slots.length ? slots[slots.length - 1] : 0;
    at = Math.max(at, prev + 1, 1);
    if (at > rounds - 1) break;
    slots.push(at);
  }
  return slots;
}

/** Orden completo de la partida según la configuración: rondas y bonus intercalados. */
function buildSteps(cfg) {
  const plan = levelPlan(cfg.rounds);
  const slots = bonusSlots(cfg.rounds, cfg.bonus);
  const steps = [];
  let bonusNo = 0;
  for (let n = 1; n <= cfg.rounds; n++) {
    const level = n <= plan.facil ? 'facil' : n <= plan.facil + plan.medio ? 'medio' : 'final';
    steps.push({ kind: 'round', n, level, options: OPTIONS_BY_LEVEL[level] });
    if (slots.includes(n)) steps.push({ kind: 'bonus', n: ++bonusNo, level: 'bonus' });
  }
  return steps;
}

/* ═══════════════════════ UTILIDADES ═══════════════════════ */

const sum = (a) => a.reduce((x, y) => x + y, 0);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const strip = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const uid = (n = 6) => crypto.randomBytes(n).toString('hex');

function shuffle(a) {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function lanUrls() {
  const port = process.env.PORT || 3000;
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const i of list || []) {
      if (i.family === 'IPv4' && !i.internal) out.push(`http://${i.address}:${port}`);
    }
  }
  return out;
}

/* ═══════════════════════ BANCO DE PREGUNTAS ═══════════════════════ */

const LEVEL_ALIASES = {
  facil: 'facil', easy: 'facil', f: 'facil',
  medio: 'medio', media: 'medio', medium: 'medio', m: 'medio',
  final: 'final', 'todo o nada': 'final',
  bonus: 'bonus', relampago: 'bonus',
};

function parseCorrect(c, opts) {
  if (typeof c === 'number' && Number.isInteger(c) && c >= 0 && c < opts.length) return c;
  if (typeof c === 'string') {
    const t = c.trim();
    if (/^[A-Da-d]$/.test(t)) return t.toUpperCase().charCodeAt(0) - 65;
    if (/^\d+$/.test(t) && +t < opts.length && !opts.includes(t)) return +t;
    const idx = opts.findIndex((o) => strip(o) === strip(t));
    if (idx >= 0) return idx;
  }
  return -1;
}

/** Clave corta y estable de una pregunta (hash FNV-1a del texto): sirve para recordar cuáles ya salieron. */
function questionKey(text) {
  let h = 0x811c9dc5;
  const t = strip(text);
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}

function buildBank(raw) {
  const bank = [];
  (Array.isArray(raw) ? raw : []).forEach((q, i) => {
    const level = LEVEL_ALIASES[strip(q && q.nivel)];
    const opciones = Array.isArray(q && q.opciones) ? q.opciones.map(String) : [];
    const correct = parseCorrect(q && q.correcta, opciones);
    const need = level === 'bonus' ? 2 : OPTIONS_BY_LEVEL[level];
    if (!level || !q.pregunta || correct < 0 || opciones.length < need) {
      console.warn(`[trivia] Pregunta #${i + 1} ignorada (nivel, correcta u opciones inválidas).`);
      return;
    }
    bank.push({
      id: bank.length,
      key: questionKey(q.pregunta),
      categoria: String(q.categoria || 'General').trim(),
      level,
      pregunta: String(q.pregunta).trim(),
      opciones,
      correct,
    });
  });
  const by = {};
  bank.forEach((q) => { by[q.level] = (by[q.level] || 0) + 1; });
  console.log(`[trivia] Banco cargado: ${bank.length} preguntas`, by);
  return bank;
}

const BANK = buildBank(RAW_QUESTIONS);

/** Categorías que se pueden elegir (tienen preguntas de rondas normales) con cuántas preguntas hay por nivel. */
const CATEGORY_META = (() => {
  const m = new Map();
  BANK.forEach((q) => {
    if (!m.has(q.categoria)) m.set(q.categoria, { name: q.categoria, facil: 0, medio: 0, final: 0, bonus: 0 });
    m.get(q.categoria)[q.level]++;
  });
  return [...m.values()].filter((c) => c.facil + c.medio + c.final > 0);
})();
const PLAYABLE_CATS = new Set(CATEGORY_META.map((c) => c.name));

/** Limpia la configuración que manda el cliente. cats vacío = todas las categorías. */
function normalizeConfig(d) {
  d = d && typeof d === 'object' ? d : {};
  const rounds = clampInt(d.rounds, LIMITS.MIN_ROUNDS, LIMITS.MAX_ROUNDS, LIMITS.DEFAULT_ROUNDS);
  const bonus = clampInt(d.bonus, 0, Math.min(LIMITS.MAX_BONUS, rounds - 1), Math.min(LIMITS.DEFAULT_BONUS, rounds - 1));
  let cats = Array.isArray(d.cats) ? [...new Set(d.cats.filter((c) => typeof c === 'string' && PLAYABLE_CATS.has(c)))] : [];
  if (cats.length >= PLAYABLE_CATS.size) cats = [];
  return { rounds, bonus, cats };
}

/** Cuántas preguntas necesita una configuración y cuántas hay disponibles en las categorías elegidas. */
function planInfo(cfg) {
  const plan = levelPlan(cfg.rounds);
  const slots = bonusSlots(cfg.rounds, cfg.bonus);
  const sel = cfg.cats.length ? new Set(cfg.cats) : null;
  const have = { facil: 0, medio: 0, final: 0, bonus: 0 };
  BANK.forEach((q) => { if (!sel || sel.has(q.categoria)) have[q.level]++; });
  return { rounds: cfg.rounds, bonus: slots.length, need: { ...plan, bonus: slots.length }, have };
}

/** Cuántas veces ha salido cada pregunta desde que arrancó el servidor (todas las salas). */
const SEEN = new Map();
const MAX_AVOID = 400;

/** Convierte el historial que manda el dispositivo en un Set de claves válidas. */
function cleanSeen(list) {
  const out = new Set();
  (Array.isArray(list) ? list : []).slice(-MAX_AVOID).forEach((k) => {
    if (typeof k === 'string' && /^[0-9a-z]{1,10}$/.test(k)) out.add(k);
  });
  return out;
}

/** Devuelve la pregunta lista para jugar: opciones recortadas al nivel y (opcionalmente) barajadas. */
function prepareQuestion(q) {
  const need = q.level === 'bonus' ? Math.min(4, q.opciones.length) : OPTIONS_BY_LEVEL[q.level];
  let opts = q.opciones.map((text, i) => ({ text, i, ok: i === q.correct }));
  if (opts.length > need) {
    const right = opts.find((o) => o.ok);
    const wrong = shuffle(opts.filter((o) => !o.ok)).slice(0, need - 1);
    opts = [right, ...wrong].sort((a, b) => a.i - b.i);
  }
  if (CFG.SHUFFLE_OPTIONS) opts = shuffle(opts);
  return {
    key: q.key,
    categoria: q.categoria,
    pregunta: q.pregunta,
    opciones: opts.map((o) => o.text),
    correct: opts.findIndex((o) => o.ok),
  };
}

function placeholderQuestion(level) {
  const n = OPTIONS_BY_LEVEL[level] || 2;
  return {
    categoria: 'Sin banco',
    pregunta: `No hay preguntas de nivel «${level}» en trivia-questions.js. (Opción A es la correcta)`,
    opciones: ['A', 'B', 'C', 'D'].slice(0, n),
    correct: 0,
  };
}

/* ═══════════════════════ SERVIDOR ═══════════════════════ */

module.exports = function attachTrivia(triviaIo) {
  /** @type {Map<string, any>} */
  const rooms = new Map();

  /* ───────────── Salas y jugadores ───────────── */

  function makeCode() {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    for (;;) {
      let c = '';
      for (let i = 0; i < 4; i++) c += abc[Math.floor(Math.random() * abc.length)];
      if (!rooms.has(c)) return c;
    }
  }

  /** Aplica una configuración ya limpia: recalcula el orden de la partida y las categorías permitidas. */
  function applyConfig(room, cfg) {
    room.config = cfg;
    room.steps = buildSteps(cfg);
    room.catSet = cfg.cats.length ? new Set(cfg.cats) : null;
  }

  function newRoom(mode, opts = {}) {
    const room = {
      code: makeCode(),
      mode,                         // 'multi' | 'solo'
      teams: !!opts.teams,          // true → cada «jugador» es un equipo con nombre
      config: normalizeConfig(opts.config), // rondas, bonus y categorías elegidas
      avoid: opts.avoid || new Set(), // preguntas que este dispositivo ya vio en partidas anteriores
      hostToken: uid(12),
      hostSockets: new Set(),
      players: [],
      phase: 'lobby',
      started: false,
      stepIdx: -1,
      step: null,
      used: new Set(),
      vote: null,
      question: null,
      reveal: null,
      bonusResult: null,
      timer: null,
      onEnd: null,
      deadline: 0,
      phaseTotal: 0,
      lock: null,
      bonusStartedAt: 0,
      lastActive: Date.now(),
    };
    rooms.set(room.code, room);
    applyConfig(room, room.config);
    return room;
  }

  function resetPlayer(p) {
    p.bars = CFG.START_BARS;
    p.eliminated = false;
    p.inventory = [];
    p.vote = null;
    p.bets = [];
    p.ready = false;
    p.wildUsed = null;
    p.hidden = null;
    p.answer = null;
    p.answerMs = null;
  }

  function cleanProfile(d, room, teams) {
    const isTeam = room ? room.teams : !!teams;
    const name = String((d && d.name) || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, isTeam ? 20 : 14);
    if (!name) return { error: isTeam ? 'Escribe el nombre de tu equipo' : 'Escribe tu nombre' };
    const taken = new Set(room ? room.players.map((p) => p.color) : []);
    let color = COLORS.includes(d.color) ? d.color : null;
    if (!color || taken.has(color)) color = COLORS.find((c) => !taken.has(c)) || COLORS[0];
    let avatar = String((d && d.avatar) || '').trim();
    if (!avatar || [...avatar].length > 3) avatar = '🙂';
    return { name, color, avatar };
  }

  function addPlayer(room, prof) {
    const p = {
      id: uid(3),
      secret: uid(12),
      name: prof.name,
      color: prof.color,
      avatar: prof.avatar,
      socketIds: new Set(),
    };
    resetPlayer(p);
    room.players.push(p);
    return p;
  }

  const isConnected = (p) => p.socketIds.size > 0;

  /* ───────────── Banco: selección de preguntas ───────────── */

  function unusedPool(room, level) {
    const lvl = BANK.filter((q) => q.level === level);
    const inSet = room.catSet ? lvl.filter((q) => room.catSet.has(q.categoria)) : lvl;
    const fresh = (list) => list.filter((q) => !room.used.has(q.id));
    // Si las categorías elegidas no alcanzan para el nivel, se completa con otras categorías
    // antes de repetir una pregunta dentro de la misma partida.
    const lists = inSet.length === lvl.length ? [lvl] : [inSet, lvl];
    for (const list of lists) {
      const p = fresh(list);
      if (p.length) return p;
    }
    // Todo agotado: se reinicia el nivel, sin repetir justo la última pregunta que salió.
    const all = lists[lists.length - 1];
    all.forEach((q) => { if (q.id !== room.lastId) room.used.delete(q.id); });
    const p = fresh(all);
    return p.length ? p : all;
  }

  /** Prioridad de una pregunta: 0 = nunca vista. Las que este dispositivo ya vio van al final de la fila. */
  const staleness = (room, q) => (room.avoid.has(q.key) ? 1000 : 0) + (SEEN.get(q.id) || 0);

  /** De un grupo de preguntas, solo las menos vistas (así se rotan todas antes de repetir). */
  function leastSeen(room, pool) {
    let min = Infinity;
    pool.forEach((q) => { min = Math.min(min, staleness(room, q)); });
    return pool.filter((q) => staleness(room, q) === min);
  }

  /** Ofrece primero las categorías que aún tienen preguntas nuevas; entre iguales, al azar. */
  function pickCategories(room, level, count) {
    const minBy = new Map();
    unusedPool(room, level).forEach((q) => {
      const r = staleness(room, q);
      if (!minBy.has(q.categoria) || r < minBy.get(q.categoria)) minBy.set(q.categoria, r);
    });
    return shuffle([...minBy.keys()]).sort((x, y) => minBy.get(x) - minBy.get(y)).slice(0, count);
  }

  function drawQuestion(room, level, category) {
    let pool = unusedPool(room, level);
    if (category) {
      const f = pool.filter((q) => q.categoria === category);
      if (f.length) pool = f;
    }
    if (!pool.length) return placeholderQuestion(level);
    const q = pick(leastSeen(room, pool));
    room.used.add(q.id);
    room.lastId = q.id;
    SEEN.set(q.id, (SEEN.get(q.id) || 0) + 1);
    return prepareQuestion(q);
  }

  /* ───────────── Temporizadores ───────────── */

  function clearTimer(room) {
    clearTimeout(room.timer);
    room.timer = null;
    room.onEnd = null;
    room.deadline = 0;
    room.phaseTotal = 0;
  }

  function fire(room) {
    const fn = room.onEnd;
    room.timer = null;
    room.onEnd = null;
    room.deadline = 0;
    room.phaseTotal = 0;
    room.lock = null;
    if (fn) fn();
  }

  function setTimer(room, ms, fn) {
    clearTimeout(room.timer);
    room.phaseTotal = ms;
    room.deadline = Date.now() + ms;
    room.onEnd = fn;
    room.timer = setTimeout(() => fire(room), ms);
  }

  function setPhase(room, phase) {
    room.phase = phase;
    room.lock = null;
    clearTimer(room);
  }

  /** Adelanta la fase actual (botón «Siguiente» de la TV). */
  function advance(room) {
    if (!room.onEnd) return;
    clearTimeout(room.timer);
    fire(room);
  }

  /** Todos listos: cierra la fase en un instante (se puede cancelar con unlock). */
  function lockThen(room) {
    if (room.lock || !room.onEnd) return;
    const remaining = Math.max(0, room.deadline - Date.now());
    const total = room.phaseTotal;
    const fn = room.onEnd;
    setTimer(room, Math.min(remaining, CFG.LOCK_MS), fn);
    room.phaseTotal = total;
    room.lock = { remaining, total, fn };
    broadcast(room);
  }

  function unlock(room) {
    if (!room.lock) return;
    const { remaining, total, fn } = room.lock;
    setTimer(room, remaining, fn);
    room.phaseTotal = total;
    room.lock = null;
  }

  /** Revisa si ya votaron / confirmaron / respondieron todos los conectados. */
  function checkEarly(room) {
    if (room.lock) return;
    const on = room.players.filter(isConnected);
    if (!on.length) return;
    if (room.phase === 'category' && on.every((p) => p.vote !== null)) lockThen(room);
    else if (room.phase === 'bet') {
      const act = on.filter((p) => !p.eliminated);
      if (act.length && act.every((p) => p.ready)) lockThen(room);
    } else if (room.phase === 'bonus' && on.every((p) => p.answer !== null)) lockThen(room);
  }

  /* ───────────── Flujo de la partida ───────────── */

  function startGame(room) {
    room.started = true;
    room.stepIdx = -1;
    room.step = null;
    room.used = new Set();
    room.question = null;
    room.reveal = null;
    room.bonusResult = null;
    room.players.forEach(resetPlayer);
    nextStep(room);
  }

  function nextStep(room) {
    if (!room.players.length || room.players.every((p) => p.eliminated)) return finish(room);
    room.stepIdx++;
    if (room.stepIdx >= room.steps.length) return finish(room);
    const step = room.steps[room.stepIdx];
    if (step.kind === 'round') startCategory(room, step);
    else startBonusIntro(room, step);
  }

  function finish(room) {
    setPhase(room, 'final');
    broadcast(room);
  }

  /* ── Fase A: votación de categoría ── */

  function startCategory(room, step) {
    room.step = step;
    setPhase(room, 'category');
    room.question = null;
    room.reveal = null;
    room.players.forEach((p) => {
      p.vote = null;
      p.ready = false;
      p.bets = [];
      p.wildUsed = null;
      p.hidden = null;
    });
    const cats = pickCategories(room, step.level, 3);
    room.vote = {
      options: [...cats.map((label, i) => ({ key: 'c' + i, label })), { key: 'q', label: '?' }],
      winner: null,
      wildFor: [],
    };
    setTimer(room, CFG.CATEGORY_MS, () => resolveCategory(room));
    broadcast(room);
  }

  function giveWildcard(player) {
    const type = pick(WILDCARDS);
    player.inventory.push({ uid: uid(3), type });
    toastPlayer(player, { kind: 'wild', type });
  }

  function resolveCategory(room) {
    const opts = room.vote.options;
    const tally = {};
    opts.forEach((o) => { tally[o.key] = 0; });
    room.players.forEach((p) => { if (p.vote && p.vote in tally) tally[p.vote]++; });
    const max = Math.max(...Object.values(tally));
    const win = pick(opts.filter((o) => tally[o.key] === max)); // empates (y 0 votos) al azar
    room.vote.winner = win.key;
    room.vote.wildFor = [];

    if (win.key === 'q') {
      room.question = drawQuestion(room, room.step.level, null);
      room.players.forEach((p) => {
        if (p.vote === 'q') {
          giveWildcard(p);
          room.vote.wildFor.push(p.id);
        }
      });
    } else {
      room.question = drawQuestion(room, room.step.level, win.label);
    }
    setPhase(room, 'catResult');
    setTimer(room, CFG.CAT_RESULT_MS, () => startBet(room));
    broadcast(room);
  }

  /* ── Fase B: apuesta de lingotes ── */

  function startBet(room) {
    setPhase(room, 'bet');
    const n = room.question.opciones.length;
    room.players.forEach((p) => {
      p.bets = Array(n).fill(0);
      p.ready = false;
      p.wildUsed = null;
      p.hidden = null;
    });
    setTimer(room, CFG.BET_MS, () => resolveRound(room));
    broadcast(room);
  }

  /* ── Fase C: pirañas y marcador ── */

  function resolveRound(room) {
    const q = room.question;
    const n = q.opciones.length;
    const correct = q.correct;
    const active = room.players.filter((p) => !p.eliminated);
    const totals = Array(n).fill(0);
    const R = new Map();

    for (const p of active) {
      const bets = p.bets.length === n ? p.bets.slice() : Array(n).fill(0);
      bets.forEach((b, i) => { totals[i] += b; });
      const placed = sum(bets);
      const lostWrong = placed - bets[correct];
      const wild = p.wildUsed ? p.wildUsed.type : null;
      const saved = wild === 'seguro' ? Math.ceil(lostWrong / 2) : 0;
      let after = bets[correct] + saved;
      const r = {
        id: p.id, before: p.bars, bets, unplaced: p.bars - placed, lostWrong,
        kept: bets[correct], saved, wild, survived: after > 0,
        rescate: 0, maestra: 0, stolen: 0, robbed: 0, after: 0, eliminated: false,
      };
      if (wild === 'rescate' && r.survived) { r.rescate = 2; after += 2; }
      if (wild === 'maestra' && p.bars > 0 && bets[correct] === p.bars) { r.maestra = 3; after += 3; }
      r.after = after;
      R.set(p.id, r);
    }

    // Piraña Ladrona: roba al líder (excluyéndose a sí misma) después de los demás efectos.
    const fx = [];
    for (const p of active) {
      const r = R.get(p.id);
      if (r.wild !== 'ladrona') continue;
      const victims = active.filter((v) => v.id !== p.id && R.get(v.id).after > 0);
      if (!r.survived || !victims.length) { fx.push({ kind: 'ladrona', pid: p.id, n: 0 }); continue; }
      const top = Math.max(...victims.map((v) => R.get(v.id).after));
      const victim = pick(victims.filter((v) => R.get(v.id).after === top));
      R.get(victim.id).after--;
      R.get(victim.id).robbed++;
      r.after++;
      r.stolen++;
      fx.push({ kind: 'ladrona', pid: p.id, n: 1, victim: victim.id });
    }

    // Eventos narrados en la TV, en orden.
    const events = [];
    active.forEach((p) => {
      const r = R.get(p.id);
      if (r.unplaced > 0) events.push({ kind: 'timeout', pid: p.id, n: r.unplaced });
    });
    active.forEach((p) => {
      const r = R.get(p.id);
      if (r.wild === 'seguro') events.push({ kind: 'seguro', pid: p.id, n: r.saved });
      if (r.wild === 'rescate') events.push({ kind: 'rescate', pid: p.id, n: r.rescate });
      if (r.wild === 'maestra') events.push({ kind: 'maestra', pid: p.id, n: r.maestra });
    });
    events.push(...fx);

    // Aplicar resultados.
    for (const p of active) {
      const r = R.get(p.id);
      p.bars = Math.max(0, r.after);
      if (p.bars === 0) { p.eliminated = true; r.eliminated = true; }
    }

    // Línea de tiempo que reproducen la TV y los celulares (ms desde el inicio de la fase).
    const timeline = [{ at: 0, type: 'stacks' }];
    let t = 2000;
    for (let i = 0; i < n; i++) {
      if (i === correct) continue;
      timeline.push({ at: t, type: 'door', opt: i });
      t += totals[i] > 0 ? 3200 : 1700;
    }
    timeline.push({ at: t, type: 'correct', opt: correct });
    t += 2400;
    events.forEach((ev) => { timeline.push({ at: t, type: 'fx', ...ev }); t += 1700; });
    timeline.push({ at: t, type: 'score' });
    t += 1400;

    room.reveal = {
      correct,
      totals,
      results: active.map((p) => R.get(p.id)),
      timeline,
      total: t + 7000,
      startedAt: Date.now(),
    };
    setPhase(room, 'reveal');
    setTimer(room, room.reveal.total, () => nextStep(room));
    broadcast(room);
  }

  /* ── Ronda Bonus Relámpago ── */

  function startBonusIntro(room, step) {
    room.step = step;
    setPhase(room, 'bonusIntro');
    room.question = null;
    room.reveal = null;
    room.bonusResult = null;
    room.players.forEach((p) => { p.answer = null; p.answerMs = null; });
    setTimer(room, CFG.BONUS_INTRO_MS, () => startBonusQuestion(room));
    broadcast(room);
  }

  function startBonusQuestion(room) {
    setPhase(room, 'bonus');
    room.question = drawQuestion(room, 'bonus', null);
    room.bonusStartedAt = Date.now();
    setTimer(room, CFG.BONUS_MS, () => resolveBonus(room));
    broadcast(room);
  }

  function resolveBonus(room) {
    const q = room.question;
    const right = room.players
      .filter((p) => p.answer === q.correct)
      .sort((a, b) => a.answerMs - b.answerMs);
    const fastest = right[0] || null;
    const rows = room.players.map((p) => {
      const ok = p.answer === q.correct;
      const row = {
        id: p.id, answer: p.answer, ms: p.answerMs, ok,
        fastest: !!fastest && fastest.id === p.id,
        reward: 0, revived: false,
      };
      if (ok) {
        row.reward = row.fastest ? 3 : 2;
        row.revived = p.eliminated;
        p.bars += row.reward;
        p.eliminated = false;
      }
      return row;
    });
    room.bonusResult = { correct: q.correct, rows };
    setPhase(room, 'bonusReveal');
    setTimer(room, CFG.BONUS_REVEAL_MS, () => nextStep(room));
    broadcast(room);
  }

  /* ───────────── Estado que se envía a los clientes ───────────── */

  function rankings(room) {
    const sorted = room.players.slice().sort((a, b) => b.bars - a.bars);
    const rank = new Map();
    sorted.forEach((p, i) => {
      rank.set(p.id, i > 0 && sorted[i - 1].bars === p.bars ? rank.get(sorted[i - 1].id) : i + 1);
    });
    return rank;
  }

  function pubState(room) {
    const step = room.step;
    const rank = rankings(room);
    const roundsDone = room.phase === 'final'
      ? room.config.rounds
      : room.steps.slice(0, Math.max(0, room.stepIdx)).filter((s) => s.kind === 'round').length;
    const pub = {
      code: room.code,
      mode: room.mode,
      teams: room.teams,
      phase: room.phase,
      stepIndex: room.stepIdx,
      steps: room.steps.map((s) => (s.kind === 'round' ? String(s.n) : 'B')),
      totalRounds: room.config.rounds,
      config: room.config,
      stepKind: step ? step.kind : null,
      round: step && step.kind === 'round' ? step.n : null,
      bonusNo: step && step.kind === 'bonus' ? step.n : null,
      roundsDone,
      level: step ? step.level : null,
      barValue: CFG.BAR_VALUE,
      hostConnected: room.hostSockets.size > 0,
      timer: room.deadline
        ? { remaining: Math.max(0, room.deadline - Date.now()), total: room.phaseTotal }
        : null,
      players: room.players.map((p) => ({
        id: p.id, name: p.name, color: p.color, avatar: p.avatar,
        connected: isConnected(p),
        bars: p.bars, eliminated: p.eliminated, rank: rank.get(p.id),
        ready: p.ready,
        voted: p.vote !== null,
        answered: p.answer !== null,
      })),
    };

    if ((room.phase === 'category' || room.phase === 'catResult') && room.vote) {
      const byKey = {};
      room.vote.options.forEach((o) => { byKey[o.key] = []; });
      room.players.forEach((p) => { if (p.vote && byKey[p.vote]) byKey[p.vote].push(p.id); });
      pub.vote = {
        options: room.vote.options,
        byKey,
        winner: room.vote.winner,
        wildFor: room.vote.wildFor,
      };
    }

    const q = room.question;
    if (q && (room.phase === 'bet' || room.phase === 'reveal' || room.phase === 'bonus' || room.phase === 'bonusReveal')) {
      pub.question = { key: q.key, categoria: q.categoria, pregunta: q.pregunta, opciones: q.opciones };
      if (room.phase === 'reveal' || room.phase === 'bonusReveal') pub.question.correct = q.correct;
    }
    if (q && room.phase === 'catResult' && room.vote.winner !== 'q') pub.question = { categoria: q.categoria };

    if (room.phase === 'reveal' && room.reveal) {
      const r = room.reveal;
      pub.reveal = {
        correct: r.correct, totals: r.totals, results: r.results, timeline: r.timeline,
        total: r.total, elapsed: Date.now() - r.startedAt,
      };
    }
    if (room.phase === 'bonusReveal' && room.bonusResult) pub.bonusResult = room.bonusResult;
    return pub;
  }

  function meState(room, p) {
    const out = {
      id: p.id, name: p.name, color: p.color, avatar: p.avatar,
      bars: p.bars, eliminated: p.eliminated,
      inventory: p.inventory.map((w) => ({ uid: w.uid, type: w.type })),
      vote: p.vote, ready: p.ready, bets: p.bets, placed: sum(p.bets),
      wild: p.wildUsed ? p.wildUsed.type : null,
      hidden: p.hidden, answer: p.answer, spy: null,
    };
    if (room.phase === 'bet' && out.wild === 'espia' && room.question) {
      const spy = Array(room.question.opciones.length).fill(0);
      room.players.forEach((o) => {
        if (o.id !== p.id && !o.eliminated) o.bets.forEach((b, i) => { spy[i] += b || 0; });
      });
      out.spy = spy;
    }
    return out;
  }

  function sendMe(room, p) {
    const me = meState(room, p);
    p.socketIds.forEach((sid) => triviaIo.to(sid).emit('S:me', me));
  }

  function toastPlayer(p, payload) {
    p.socketIds.forEach((sid) => triviaIo.to(sid).emit('toast', payload));
  }

  function broadcast(room) {
    room.lastActive = Date.now();
    triviaIo.to(room.code).emit('S:pub', pubState(room));
    room.players.forEach((p) => sendMe(room, p));
  }

  /* ───────────── Sockets ───────────── */

  triviaIo.on('connection', (socket) => {
    socket.data = { code: null, host: false, playerId: null };

    const ctx = () => {
      const room = rooms.get(socket.data.code);
      const player = room ? room.players.find((p) => p.id === socket.data.playerId) : null;
      return { room, player };
    };

    /** Registra un manejador con ack opcional y protección contra errores. */
    const on = (event, handler) => {
      socket.on(event, (data, ack) => {
        if (typeof data === 'function') { ack = data; data = {}; }
        const reply = typeof ack === 'function' ? ack : () => {};
        try { handler(data && typeof data === 'object' ? data : {}, reply); }
        catch (err) { console.error(`[trivia] Error en «${event}»:`, err); reply({ ok: false, error: 'Error interno del servidor' }); }
      });
    };

    const toast = (msg, kind = 'err') => socket.emit('toast', { msg, kind });

    function attach(room, { isHost, player }) {
      detach();
      socket.data = { code: room.code, host: !!isHost, playerId: player ? player.id : null };
      socket.join(room.code);
      if (isHost) room.hostSockets.add(socket.id);
      if (player) player.socketIds.add(socket.id);
    }

    function detach() {
      const room = rooms.get(socket.data.code);
      if (room) {
        room.hostSockets.delete(socket.id);
        const p = room.players.find((x) => x.id === socket.data.playerId);
        if (p) p.socketIds.delete(socket.id);
        socket.leave(room.code);
        socket.data = { code: null, host: false, playerId: null };
        broadcast(room);
        checkEarly(room);
      }
    }

    const hostRoom = () => {
      const { room } = ctx();
      return room && socket.data.host ? room : null;
    };

    /* ── Salas ── */

    on('room:create', (d, ack) => {
      const mode = d.mode === 'solo' ? 'solo' : 'multi';
      const teams = !!d.teams;
      let prof = null;
      if (mode === 'solo') {
        prof = cleanProfile(d.player || {}, null, teams);
        if (prof.error) return ack({ ok: false, error: prof.error });
      }
      detach();
      const room = newRoom(mode, { teams, avoid: cleanSeen(d.seen), config: d.config });
      let player = null;
      if (prof) player = addPlayer(room, prof);
      attach(room, { isHost: true, player });
      ack({
        ok: true, code: room.code, hostToken: room.hostToken, mode, teams,
        playerId: player && player.id, secret: player && player.secret, lan: lanUrls(),
      });
      broadcast(room);
      if (mode === 'solo') startGame(room);
    });

    /* ── Ajustes de partida (no necesitan sala) ── */

    on('meta', (d, reply) => reply({ ok: true, categories: CATEGORY_META, limits: LIMITS }));
    on('plan', (d, reply) => reply({ ok: true, ...planInfo(normalizeConfig(d)) }));

    on('room:peek', (d, ack) => {
      const room = rooms.get(String(d.code || '').toUpperCase().trim());
      if (!room || room.mode !== 'multi') return ack({ ok: false, error: 'Sala no encontrada' });
      ack({
        ok: true,
        teams: room.teams,
        taken: room.players.map((p) => p.color),
        full: room.players.length >= CFG.MAX_PLAYERS,
        started: room.started,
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
      if (!room || room.mode !== 'multi') return ack({ ok: false, error: 'No existe una sala con ese código' });
      const prof = cleanProfile(d, room);
      if (prof.error) return ack({ ok: false, error: prof.error });

      const sameName = room.players.find((p) => strip(p.name) === strip(prof.name));
      if (room.started) {
        // Partida en curso: solo se puede retomar el lugar de alguien desconectado.
        if (sameName && !isConnected(sameName)) {
          attach(room, { isHost: false, player: sameName });
          ack({ ok: true, playerId: sameName.id, secret: sameName.secret, code: room.code });
          return broadcast(room);
        }
        return ack({ ok: false, error: 'La partida ya comenzó' });
      }
      if (room.players.length >= CFG.MAX_PLAYERS) return ack({ ok: false, error: 'La sala está llena (8/8)' });
      if (sameName) return ack({ ok: false, error: 'Ese nombre ya está en uso' });

      const player = addPlayer(room, prof);
      attach(room, { isHost: false, player });
      ack({ ok: true, playerId: player.id, secret: player.secret, code: room.code });
      broadcast(room);
    });

    on('room:leave', () => {
      const { room, player } = ctx();
      if (!room) return;
      if (player && !room.started && !socket.data.host) {
        room.players = room.players.filter((p) => p.id !== player.id);
      }
      detach();
    });

    on('room:close', () => {
      const room = hostRoom();
      if (!room) return;
      clearTimer(room);
      triviaIo.to(room.code).emit('room:closed');
      triviaIo.in(room.code).socketsLeave(room.code);
      rooms.delete(room.code);
      socket.data = { code: null, host: false, playerId: null };
    });

    /* ── Controles de la pantalla principal ── */

    on('host:start', () => {
      const room = hostRoom();
      if (!room || room.phase !== 'lobby') return;
      if (!room.players.length) return toast('Necesitas al menos 1 jugador conectado');
      startGame(room);
    });

    on('host:config', (d, reply) => {
      const room = hostRoom();
      if (!room || (room.phase !== 'lobby' && room.phase !== 'final')) return reply({ ok: false, error: 'Los ajustes solo se cambian en la sala de espera' });
      applyConfig(room, normalizeConfig(d));
      broadcast(room);
      reply({ ok: true });
    });

    on('host:skip', () => {
      const room = hostRoom();
      if (room) advance(room);
    });

    on('host:restart', () => {
      const room = hostRoom();
      if (room && room.phase === 'final') startGame(room);
    });

    on('host:kick', (d) => {
      const room = hostRoom();
      if (!room || room.phase !== 'lobby') return;
      const p = room.players.find((x) => x.id === d.playerId);
      if (!p) return;
      p.socketIds.forEach((sid) => {
        triviaIo.to(sid).emit('room:closed', { kicked: true });
        const s = triviaIo.sockets.get(sid);
        if (s) { s.leave(room.code); s.data = { code: null, host: false, playerId: null }; }
      });
      room.players = room.players.filter((x) => x.id !== p.id);
      broadcast(room);
    });

    /* ── Fase A: voto de categoría ── */

    on('vote', (d) => {
      const { room, player } = ctx();
      if (!room || !player || room.phase !== 'category') return;
      if (!room.vote.options.some((o) => o.key === d.key)) return;
      player.vote = d.key;
      broadcast(room);
      checkEarly(room);
    });

    /* ── Fase B: apuestas ── */

    on('bet:add', (d) => {
      const { room, player } = ctx();
      if (!room || !player || room.phase !== 'bet' || player.eliminated || player.ready) return;
      const n = room.question.opciones.length;
      const opt = Number.isInteger(d.opt) ? d.opt : -1;
      if (opt < 0 || opt >= n) return;
      if (player.hidden === opt) return toast('Esa opción está descartada');
      const unplaced = player.bars - sum(player.bets);
      if (unplaced <= 0) return toast('Ya colocaste todos tus lingotes', 'info');
      const add = d.n === 'all' ? unplaced : Math.min(unplaced, d.n === 5 ? 5 : 1);
      const rompe = player.wildUsed && player.wildUsed.type === 'rompe';
      const fillsLastEmpty = player.bets[opt] === 0 && player.bets.every((b, i) => i === opt || b > 0);
      if (!rompe && fillsLastEmpty) return toast('Deja al menos una trampilla en $0');
      player.bets[opt] += add;
      pushBetUpdate(room, player);
    });

    on('bet:clear', (d) => {
      const { room, player } = ctx();
      if (!room || !player || room.phase !== 'bet' || player.eliminated || player.ready) return;
      const opt = Number.isInteger(d.opt) ? d.opt : -1;
      if (opt < 0 || opt >= player.bets.length) return;
      player.bets[opt] = 0;
      pushBetUpdate(room, player);
    });

    on('bet:ready', (d) => {
      const { room, player } = ctx();
      if (!room || !player || room.phase !== 'bet' || player.eliminated) return;
      if (d.ready) {
        const left = player.bars - sum(player.bets);
        if (left > 0) return toast(`Te faltan ${left} lingote${left === 1 ? '' : 's'} por colocar`);
        player.ready = true;
        broadcast(room);
        checkEarly(room);
      } else {
        player.ready = false;
        unlock(room);
        broadcast(room);
      }
    });

    function pushBetUpdate(room, player) {
      sendMe(room, player);
      room.players.forEach((o) => {
        if (o !== player && o.wildUsed && o.wildUsed.type === 'espia') sendMe(room, o);
      });
    }

    /* ── Comodines ── */

    on('wild:use', (d) => {
      const { room, player } = ctx();
      if (!room || !player || room.phase !== 'bet') return;
      if (player.eliminated) return toast('Los eliminados no pueden usar comodines');
      if (player.wildUsed) return toast('Solo 1 comodín por ronda');
      const item = player.inventory.find((w) => w.uid === d.uid);
      if (!item) return;
      const n = room.question.opciones.length;

      if (item.type === 'descarte') {
        if (n < 3) return toast('El Descarte no funciona en la Final');
        const wrong = [...Array(n).keys()].filter((i) => i !== room.question.correct);
        const free = wrong.filter((i) => player.bets[i] === 0);
        player.hidden = pick(free.length ? free : wrong);
      }
      player.wildUsed = { type: item.type };
      player.inventory = player.inventory.filter((w) => w.uid !== item.uid);
      toast('Comodín activado', 'ok');
      pushBetUpdate(room, player);
    });

    /* ── Bonus ── */

    on('bonus:answer', (d) => {
      const { room, player } = ctx();
      if (!room || !player || room.phase !== 'bonus' || player.answer !== null) return;
      const opt = Number.isInteger(d.opt) ? d.opt : -1;
      if (opt < 0 || opt >= room.question.opciones.length) return;
      player.answer = opt;
      player.answerMs = Date.now() - room.bonusStartedAt;
      broadcast(room);
      checkEarly(room);
    });

    /* ── Desconexión ── */

    socket.on('disconnect', () => detach());
  });

  /* ───────────── Limpieza de salas abandonadas ───────────── */

  const sweeper = setInterval(() => {
    const now = Date.now();
    for (const [code, room] of rooms) {
      const empty = !room.hostSockets.size && !room.players.some(isConnected);
      if (empty && now - room.lastActive > CFG.ROOM_IDLE_MS) {
        clearTimer(room);
        rooms.delete(code);
      }
    }
  }, 5 * 60 * 1000);
  if (sweeper.unref) sweeper.unref();

  return { rooms, CFG };
};
