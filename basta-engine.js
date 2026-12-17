'use strict';

/**
 * ═══════════════════════════════════════════════════════════════════
 *  ¡BASTA! CAÓTICO — reglas puras (sin sockets ni temporizadores)
 * ═══════════════════════════════════════════════════════════════════
 *  Letras, categorías, eventos, sabotajes, validación de la letra,
 *  detección de respuestas repetidas y puntaje del Tribunal.
 *  El servidor (basta-server.js) maneja salas, fases y tiempos.
 */

/** Sin Ñ, W, X, Y, Z (22 letras; con 7 rondas máximo nunca se agotan). */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUV'.split('');

const CLASSIC_NAMES = [
  'País o Ciudad', 'Comida o Bebida', 'Animal', 'Película o Serie', 'Canción o Artista', 'Marca famosa',
  'Persona famosa', 'Color', 'Objeto de la casa', 'Profesión u Oficio', 'Videojuego', 'Deporte',
];

const FUNNY_NAMES = [
  'Excusa para llegar tarde',
  'Algo que NO dirías en una primera cita',
  'Algo que dices cuando te tropiezas en público',
  'Excusa para cancelar un plan a último minuto',
  'Algo que gritaría tu mamá cuando está enojada',
  'Algo que haces cuando crees que nadie te ve',
  'Razón absurda para terminar con alguien',
  'Algo que te da pena admitir que te gusta',
  'Mentira típica en el trabajo o la escuela',
  'Algo que nunca debes hacer en una boda',
  'Un pésimo regalo',
  'Algo que NO deberías meter al microondas',
  'Algo que encuentras en el fondo de una mochila',
  'Algo que llevarías a un apocalipsis zombi',
  'Algo que huele muy mal',
  'Cosa inútil que compraste por impulso',
  'Algo que siempre se pierde en la casa',
  'Un arma ridícula para defenderte',
  'Algo que encuentras debajo del sillón',
  'Cosa que jamás prestarías',
  'Un superpoder completamente inútil',
  'Nombre ridículo para una mascota',
  'Algo que gritarías en una montaña rusa',
  'Nombre para una banda de rock o cumbia',
  'Un delito súper tonto por el que te arrestarían',
  'Algo que harías si fueras invisible por 1 hora',
  'Apodo para alguien que te cae mal',
  'Algo que te daría miedo encontrar en tu cama',
  'Qué comprarías primero si te ganas la lotería',
  'Título de una película sobre tu vida',
];

const CLASSIC = CLASSIC_NAMES.map((name, i) => ({ id: 'c' + i, name, kind: 'classic' }));
const FUNNY = FUNNY_NAMES.map((name, i) => ({ id: 'f' + i, name, kind: 'funny' }));

/** Eventos globales: 1 al azar por ronda. */
const EVENTS = {
  teclado: { id: 'teclado', name: 'Teclado Roto', icon: '⌨️', desc: '¡Prohibido borrar! Las teclas Borrar y Suprimir no funcionan esta ronda.' },
  relampago: { id: 'relampago', name: 'Ronda Relámpago', icon: '⚡', desc: 'Todos tienen solo 25 segundos en total. No hay botón ¡BASTA!' },
  doble: { id: 'doble', name: 'Doble o Nada', icon: '💰', desc: 'La 5.ª categoría vale 200 pts… pero si la dejas vacía pierdes 50.' },
  cambio: { id: 'cambio', name: 'Cambio Sorpresa', icon: '🔀', desc: 'A los 12 segundos la 4.ª categoría cambia y se borra lo que llevaras en ella.' },
};
const EVENT_IDS = Object.keys(EVENTS);

/** Sabotajes: cada jugador recibe 1 al azar por ronda. */
const POWERS = {
  freeze: { id: 'freeze', name: 'Congelar', icon: '❄️', desc: 'Bloquea los campos del rival durante 5 segundos.' },
  eraser: { id: 'eraser', name: 'Borrador Maldito', icon: '🧽', desc: 'Borra el último campo que el rival llenó o está escribiendo.' },
  dirty: { id: 'dirty', name: 'Pantalla Sucia', icon: '🫧', desc: 'Llena su pantalla de manchas que debe limpiar tocándolas.' },
  quake: { id: 'quake', name: 'Terremoto', icon: '🌋', desc: 'Sacude toda su pantalla durante 8 segundos.' },
};
const POWER_IDS = Object.keys(POWERS);

/** Tiempos (ms) y puntos. El servidor los lee en cada fase, así que las pruebas pueden acortarlos. */
const CFG = {
  MIN_PLAYERS: 2, MAX_PLAYERS: 10, ROUNDS: [3, 5, 7], DEFAULT_ROUNDS: 5,
  INTRO_MS: 10500,        // ruleta + categorías + evento
  WRITE_MS: 90000,        // escritura normal (multijugador)
  SOLO_MS: 45000,         // escritura en solitario
  RELAMPAGO_MS: 25000,    // Ronda Relámpago
  CAMBIO_AT_MS: 12000,    // Cambio Sorpresa
  BASTA_MS: 5000,         // cuenta regresiva tras ¡BASTA!
  LOCK_MS: 2200,          // «¡Tiempo!»
  VOTE_MS: 15000,         // votación por categoría
  RESULT_MS: 4500,        // veredicto por categoría
  SOLO_RESULT_MS: 2300,   // veredicto en solitario (sin votos)
  SCORES_MS: 7000,        // marcador entre rondas
  FREEZE_MS: 5000, QUAKE_MS: 8000, DIRTY_N: 5,
  PTS_UNIQUE: 100, PTS_SHARED: 50, DOUBLE_MULT: 2, DOUBLE_EMPTY: -50, SOLO_BONUS_PER_SEC: 5,
  MAX_LEN: 60,
};

/* ───────────── Utilidades ───────────── */

const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Minúsculas y sin acentos (la ñ se conserva como letra aparte). */
function norm(s) {
  return String(s == null ? '' : s).toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ');
}

const ARTICLES = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'lo']);

/** Palabras sin signos al inicio («¡Hola!», "Perro"). */
function wordsOf(text) {
  return norm(text).split(/\s+/).map((w) => w.replace(/^[^a-z0-9ñ]+/, '')).filter(Boolean);
}

/**
 * ¿La respuesta cumple la letra?
 *  - Clásicas (y graciosas en modo estricto): la respuesta empieza con la letra
 *    (se acepta «La Paz» para P: el artículo no cuenta).
 *  - Graciosas (frases libres): basta con que alguna palabra empiece con la letra.
 */
function letterOk(text, letter, kind, opts) {
  const t = String(text == null ? '' : text).trim();
  if (t.replace(/\s/g, '').length < 2) return false;
  const L = norm(letter);
  const ws = wordsOf(t);
  if (!ws.length) return false;
  if (kind === 'funny' && !(opts && opts.strictFunny)) return ws.some((w) => w[0] === L);
  let i = 0;
  while (i < ws.length - 1 && ARTICLES.has(ws[i])) i++;
  return ws[0][0] === L || ws[i][0] === L;
}

/** Clave para detectar respuestas repetidas: sin acentos, signos ni artículos iniciales. */
function answerKey(text) {
  const ws = wordsOf(text).map((w) => w.replace(/[^a-z0-9ñ]+/g, '')).filter(Boolean);
  let i = 0;
  while (i < ws.length - 1 && ARTICLES.has(ws[i])) i++;
  return ws.slice(i).join(' ');
}

/** Bolsa sin repetición: se vuelve a llenar cuando se acaba. */
function makePool(items) {
  let bag = [];
  return {
    draw(excludeIds = []) {
      if (!bag.length) bag = shuffle(items.slice());
      let i = bag.findIndex((x) => !excludeIds.includes(x.id));
      if (i < 0) { bag = shuffle(items.slice()); i = bag.findIndex((x) => !excludeIds.includes(x.id)); }
      if (i < 0) i = 0;
      return bag.splice(i, 1)[0];
    },
  };
}

/** Reinicia letras, categorías y eventos de una partida. */
function newGame(room) {
  room.letterBag = shuffle(LETTERS.slice());
  room.usedLetters = [];
  room.pools = { classic: makePool(CLASSIC), funny: makePool(FUNNY) };
  room.eventBag = [];
  room.lastEvent = null;
}

function drawEvent(room) {
  if (!room.eventBag.length) {
    room.eventBag = shuffle(EVENT_IDS.slice());
    // que la primera de la bolsa nueva no repita la última de la anterior
    if (room.eventBag.length > 1 && room.eventBag[room.eventBag.length - 1] === room.lastEvent) room.eventBag.unshift(room.eventBag.pop());
  }
  const id = room.eventBag.pop();
  room.lastEvent = id;
  return EVENTS[id];
}

/** Elige letra (sin repetir en la partida), 3 clásicas + 2 graciosas en orden aleatorio y 1 evento. */
function pickRound(room) {
  if (!room.letterBag || !room.letterBag.length) room.letterBag = shuffle(LETTERS.slice()); // (con 7 rondas máximo no pasa)
  const letter = room.letterBag.pop();
  room.usedLetters.push(letter);
  const cats = [];
  for (let i = 0; i < 3; i++) cats.push(room.pools.classic.draw(cats.map((c) => c.id)));
  for (let i = 0; i < 2; i++) cats.push(room.pools.funny.draw(cats.map((c) => c.id)));
  return { letter, cats: shuffle(cats), event: drawEvent(room) };
}

/** Categoría nueva del mismo tipo (Cambio Sorpresa). */
function replacementFor(room, cats, i) {
  const kind = cats[i].kind;
  return room.pools[kind].draw(cats.map((c) => c.id));
}

const randomPower = () => POWER_IDS[Math.floor(Math.random() * POWER_IDS.length)];

/** ¿Cuántas respuestas están llenas y cumplen la letra? */
function countFilled(answers, cats, letter, opts) {
  let n = 0;
  for (let i = 0; i < cats.length; i++) if (letterOk(answers[i], letter, cats[i].kind, opts)) n++;
  return n;
}

/* ───────────── Tribunal ───────────── */

/**
 * Califica una categoría.
 * items: [{ pid, text, state: 'empty' | 'bad' | 'vote', acc, rej, accepted }]
 *   - 'empty': vacía → 0 pts (o penalización en Doble o Nada)
 *   - 'bad': no cumple la letra → 0 pts
 *   - 'vote': decide el Tribunal; `accepted` ya viene resuelto
 * opts: { mult, emptyPenalty }
 * Devuelve [{ pid, pts, kind: 'empty'|'bad'|'rejected'|'unique'|'shared' }].
 */
function scoreCategory(items, opts = {}) {
  const mult = opts.mult || 1;
  const groups = new Map();
  items.forEach((it) => {
    if (it.state === 'vote' && it.accepted) {
      const k = answerKey(it.text);
      groups.set(k, (groups.get(k) || 0) + 1);
    }
  });
  return items.map((it) => {
    if (it.state === 'empty') return { pid: it.pid, pts: opts.emptyPenalty || 0, kind: 'empty' };
    if (it.state === 'bad') return { pid: it.pid, pts: 0, kind: 'bad' };
    if (!it.accepted) return { pid: it.pid, pts: 0, kind: 'rejected' };
    const shared = groups.get(answerKey(it.text)) > 1;
    return { pid: it.pid, pts: (shared ? CFG.PTS_SHARED : CFG.PTS_UNIQUE) * mult, kind: shared ? 'shared' : 'unique' };
  });
}

/** Veredicto de una respuesta: se rechaza solo si hay MÁS rechazos que aprobaciones (empate o sin votos = vale). */
const verdict = (acc, rej) => rej <= acc;

module.exports = {
  LETTERS, CLASSIC, FUNNY, EVENTS, EVENT_IDS, POWERS, POWER_IDS, CFG,
  shuffle, norm, wordsOf, letterOk, answerKey, makePool, newGame, drawEvent, pickRound, replacementFor,
  randomPower, countFilled, scoreCategory, verdict,
};
