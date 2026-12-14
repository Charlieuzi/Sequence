'use strict';

/**
 * ═══════════════════════════════════════════════════════════════════
 *  UNO NO MERCY (Edición Expansión) — motor de reglas
 * ═══════════════════════════════════════════════════════════════════
 *  Lógica pura: sin sockets ni temporizadores. `uno-server.js` se encarga de
 *  las salas, los bots con retardo y los tiempos; este módulo sólo recibe
 *  acciones y modifica el estado de la sala.
 *
 *  Las acciones dejan "efectos" en room.fx (sonidos y animaciones de la TV) y
 *  suman room.hold (ms que la TV necesita para mostrarlos antes del siguiente turno).
 *
 *  Carta: { id, c: 'R'|'B'|'G'|'Y'|'W', t: tipo }
 *    números  '0'..'9'      · '10' vuelve a jugar
 *    de color 'rev' 'skip' 'skipall' 'disc' 'd2' 'd4'
 *    comodín  'wrev4' 'wrev8' 'wd6' 'wd10' 'wroul' 'wdisc' 'wfinal' 'wdeath'
 */

const COLORS = ['R', 'B', 'G', 'Y'];
const COLOR_NAME = { R: 'Rojo', B: 'Azul', G: 'Verde', Y: 'Amarillo' };
const DRAW_VAL = { d2: 2, d4: 4, wrev4: 4, wrev8: 8, wd6: 6, wd10: 10 };

const CFG = {
  HAND: 7,            // cartas iniciales
  MERCY: 25,          // con 25 o más cartas: eliminado
  DEATH_TO: 24,       // Muerte Súbita: todos roban hasta tener 24
  FX: 1,              // multiplicador de las pausas de animación (0 = sin pausas, para pruebas)
  MERCY_MS: 5000,     // ventana para usar la Moneda antes de ser eliminado
  ROULETTE_MS: 12000, // tiempo para elegir color en la Ruleta
  MIN_PLAYERS: 2,
  MAX_PLAYERS: 10,
};

const CARD_NAME = {
  d2: '+2', d4: '+4', rev: 'Reversa', skip: 'Salto', skipall: 'Saltar a todos', disc: 'Descartar todo',
  10: '10 · Vuelve a jugar', wrev4: 'Comodín Reversa +4', wrev8: 'Comodín Reversa +8', wd6: 'Comodín +6',
  wd10: 'Comodín +10', wroul: 'Ruleta de Color', wdisc: 'Comodín Descartar todo',
  wfinal: 'Ataque Final', wdeath: 'Muerte Súbita',
};
const cardName = (c) => (CARD_NAME[c.t] || c.t) + (c.c !== 'W' ? ' ' + COLOR_NAME[c.c].toLowerCase() : '');

const isDraw = (c) => c.t in DRAW_VAL;
const isNumber = (c) => /^[0-9]$/.test(c.t);
/** Carta de Acción/Comodín para el Ataque Final: todo lo que no sea número (0-9) ni 10. */
const isAction = (c) => !isNumber(c) && c.t !== '10';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ───────────────────────── Mazo ───────────────────────── */

function buildDeck(room) {
  const cards = [];
  const add = (c, t, n) => { for (let i = 0; i < n; i++) cards.push({ id: ++room.nextId, c, t }); };
  for (const c of COLORS) {
    add(c, '0', 1);
    for (let n = 1; n <= 9; n++) add(c, String(n), 2);
    add(c, '10', 2); add(c, 'd2', 3); add(c, 'd4', 2);
    add(c, 'rev', 2); add(c, 'skip', 2); add(c, 'skipall', 2); add(c, 'disc', 2);
  }
  add('W', 'wrev4', 3); add('W', 'wrev8', 2); add('W', 'wd6', 3); add('W', 'wd10', 2);
  add('W', 'wroul', 3); add('W', 'wdisc', 3); add('W', 'wfinal', 2); add('W', 'wdeath', 2);
  return shuffle(cards);
}

/** Roba una carta; si el mazo se acaba baraja el descarte y, si tampoco alcanza, abre otro mazo. */
function draw1(room) {
  if (!room.draw.length) {
    if (room.discard.length > 1) {
      const top = room.discard.pop();
      room.draw = shuffle(room.discard);
      room.discard = [top];
    } else {
      const d = buildDeck(room);
      room.totalCards += d.length;
      room.draw = d;
    }
  }
  return room.draw.pop();
}

/* ───────────────────────── Utilidades ───────────────────────── */

const byId = (room, id) => room.players.find((p) => p.id === id) || null;
const aliveList = (room) => room.players.filter((p) => p.alive);
const fx = (room, e) => { room.fx.push(e); };
const hold = (room, ms) => { room.hold += Math.round(ms * CFG.FX); };
const say = (room, msg) => { room.log.push(msg); if (room.log.length > 40) room.log.shift(); };

/** Índice del jugador vivo que queda `steps` lugares después de `from` en la dirección actual. */
function stepIdx(room, from, steps = 1) {
  const n = room.players.length;
  let i = from, s = 0, guard = 0;
  while (s < steps && guard++ < n * (steps + 1)) {
    i = (i + room.dir + n) % n;
    if (room.players[i].alive) s++;
  }
  return i;
}

function canPlay(room, card) {
  if (room.pending > 0) return isDraw(card);
  if (card.c === 'W') return true;
  const top = room.top;
  return card.c === room.color || (top.c !== 'W' && card.t === top.t);
}
const playableIds = (room, p) => p.hand.filter((c) => canPlay(room, c)).map((c) => c.id);

function give(room, p, n, why) {
  for (let i = 0; i < n; i++) p.hand.push(draw1(room));
  p.uno = false;
  if (n > 0) { fx(room, { t: 'draw', pid: p.id, n, why: why || 'draw' }); hold(room, Math.min(2600, 250 + n * 80)); }
}

/** Mete cartas en el descarte justo debajo de la carta de arriba (sin tapar la que se ve). */
function bury(room, cards) {
  if (!cards.length) return;
  room.discard.splice(room.discard.length - 1, 0, ...cards);
}

/* ───────────────────────── Fin de partida ───────────────────────── */

function win(room, p) {
  if (room.phase !== 'play') return;
  room.phase = 'over';
  room.winner = p ? p.id : null;
  room.prompt = null; room.cont = null;
  fx(room, { t: 'win', pid: room.winner });
  say(room, p ? `🏆 ¡${p.name} gana la partida!` : 'Fin de la partida');
}

function eliminate(room, p) {
  if (!p.alive) return;
  p.alive = false;
  bury(room, p.hand);
  p.hand = []; p.uno = false; p.coin.armed = false;
  fx(room, { t: 'elim', pid: p.id });
  hold(room, 2200);
  say(room, `💀 ${p.name} llegó a ${CFG.MERCY} cartas y quedó ELIMINADO`);
  const alive = aliveList(room);
  if (alive.length === 1) win(room, alive[0]);
}

function revive(room, p) {
  bury(room, p.hand);
  p.hand = [];
  p.coin.used = true; p.coin.armed = false; p.coin.kind = 'piedad';
  give(room, p, CFG.HAND, 'revive');
  fx(room, { t: 'coin', kind: 'piedad', pid: p.id });
  hold(room, 2000);
  say(room, `🪙 ${p.name} usó la Moneda de PIEDAD: descartó su mano y robó ${CFG.HAND} cartas nuevas`);
}

/**
 * Tras un efecto: ¿alguien llegó a 25 o más? Si tiene Moneda se le ofrece usarla
 * (una ventana de MERCY_MS; los bots deciden al instante); si no, queda eliminado.
 * Cuando ya no queda nadie en peligro se ejecuta `then`.
 */
function settle(room, then) {
  const step = () => {
    if (room.phase !== 'play') return;
    const p = room.players.find((x) => x.alive && x.hand.length >= CFG.MERCY);
    if (!p) return then();
    fx(room, { t: 'alarm', pid: p.id, n: p.hand.length });
    if (!p.coin.used) {
      if (p.bot) { revive(room, p); return step(); }
      room.prompt = { type: 'mercy', pid: p.id, n: p.hand.length, ms: CFG.MERCY_MS + room.hold };
      room.cont = step;
      fx(room, { t: 'mercyAsk', pid: p.id });
      return undefined;
    }
    eliminate(room, p);
    return step();
  };
  step();
}

/* ───────────────────────── Turnos ───────────────────────── */

function startTurn(room) {
  room.turnNo++;
  room.players.forEach((p) => { p.coin.armed = false; });
  const p = room.players[room.cur];
  fx(room, { t: 'turn', pid: p.id });
}

function endTurn(room, from, steps) {
  if (room.phase !== 'play') return;
  const alive = aliveList(room);
  if (alive.length <= 1) return win(room, alive[0] || null);
  let idx = steps === 0 ? from : stepIdx(room, from, steps);
  if (!room.players[idx].alive) idx = stepIdx(room, idx, 1);
  room.cur = idx;
  startTurn(room);
  return undefined;
}

const fail = (error) => ({ ok: false, error });

function turnCheck(room, pid) {
  if (room.phase !== 'play') return 'La partida no está en curso';
  if (room.prompt) return 'Hay una decisión pendiente';
  const p = byId(room, pid);
  if (!p || !p.alive) return 'Estás eliminado';
  if (room.players[room.cur].id !== pid) return 'No es tu turno';
  return null;
}

/* ───────────────────────── Inicio ───────────────────────── */

function start(room) {
  const ps = room.players;
  if (ps.length < CFG.MIN_PLAYERS) return fail(`Se necesitan al menos ${CFG.MIN_PLAYERS} jugadores`);
  room.nextId = 0; room.totalCards = 0;
  room.draw = buildDeck(room); room.totalCards = room.draw.length;
  room.discard = []; room.fx = []; room.hold = 0; room.log = [];
  room.dir = 1; room.pending = 0; room.prompt = null; room.cont = null; room.winner = null; room.turnNo = 0;
  ps.forEach((p) => { p.hand = []; p.alive = true; p.uno = false; p.coin = { used: false, armed: false, kind: null }; });
  for (let r = 0; r < CFG.HAND; r++) ps.forEach((p) => p.hand.push(draw1(room)));
  // Primera carta: un número sencillo (nada de 0, 7 ni 10) para no empezar con un efecto.
  const skipped = [];
  let first = draw1(room);
  while (!/^[1-689]$/.test(first.t)) { skipped.push(first); first = draw1(room); }
  room.draw.unshift(...skipped);
  room.discard.push(first); room.top = first; room.color = first.c;
  room.phase = 'play';
  room.cur = Math.floor(Math.random() * ps.length);
  fx(room, { t: 'start' });
  say(room, '¡Comienza la partida!');
  startTurn(room);
  return { ok: true };
}

/* ───────────────────────── Jugar una carta ───────────────────────── */

function rotateHands(room) {
  const order = [];
  let i = room.cur;
  do { order.push(room.players[i]); i = stepIdx(room, i, 1); } while (i !== room.cur);
  const hands = order.map((p) => p.hand);
  order.forEach((p, k) => { p.hand = hands[(k - 1 + order.length) % order.length]; p.uno = false; });
  fx(room, { t: 'rotate', dir: room.dir });
  hold(room, 1100);
}

function discardColor(room, p, color) {
  const out = p.hand.filter((c) => c.c === color);
  if (!out.length) return;
  p.hand = p.hand.filter((c) => c.c !== color);
  bury(room, out);
  fx(room, { t: 'discard', pid: p.id, n: out.length, color });
  hold(room, 900 + out.length * 60);
}

function play(room, pid, prm) {
  const err = turnCheck(room, pid);
  if (err) return fail(err);
  const p = byId(room, pid);
  const card = p.hand.find((c) => c.id === (prm && prm.id));
  if (!card) return fail('Esa carta no está en tu mano');
  if (!canPlay(room, card)) return fail(room.pending > 0 ? `Hay +${room.pending} en juego: apila una carta de robo o roba el castigo` : 'Esa carta no se puede jugar ahora');

  let color = null, target = null;
  if (card.c === 'W' && card.t !== 'wroul') {
    if (!COLORS.includes(prm.color)) return fail('Elige un color');
    color = prm.color;
  }
  if (card.t === '7') {
    const others = aliveList(room).filter((x) => x.id !== pid);
    target = others.find((x) => x.id === prm.target) || (others.length === 1 ? others[0] : null);
    if (!target) return fail('Elige con qué jugador cambias de mano');
  }

  // Moneda SIN PIEDAD armada: duplica el valor de la carta de robo que se tira.
  let mult = 1;
  if (p.coin.armed) {
    if (isDraw(card) && !p.coin.used) {
      mult = 2; p.coin.used = true; p.coin.kind = 'x2';
      fx(room, { t: 'coin', kind: 'x2', pid, value: DRAW_VAL[card.t] * 2 });
      hold(room, 1800);
      say(room, `🔥 ${p.name} activó la Moneda SIN PIEDAD: ¡${cardName(card)} se duplica!`);
    }
    p.coin.armed = false;
  }

  p.hand.splice(p.hand.indexOf(card), 1);
  room.discard.push(card); room.top = card;
  room.color = card.c === 'W' ? (color || room.color) : card.c;
  fx(room, { t: 'play', pid, card, color: room.color });
  hold(room, 500);
  say(room, `${p.name} jugó ${cardName(card)}${color ? ' → ' + COLOR_NAME[color] : ''}`);

  // Efectos que tocan la mano de quien juega
  if (card.t === 'disc') discardColor(room, p, card.c);
  if (card.t === 'wdisc') discardColor(room, p, color);

  if (!p.hand.length) { win(room, p); return { ok: true, won: true }; }

  // ¡UNO!: si se queda con 1 carta sin haber presionado el botón → +2
  if (p.hand.length === 1) {
    if (p.uno) { fx(room, { t: 'unoOk', pid }); }
    else {
      fx(room, { t: 'unoFail', pid });
      say(room, `⚠️ ${p.name} olvidó decir ¡UNO! y roba 2`);
      give(room, p, 2, 'uno');
    }
  }
  p.uno = false;

  const from = room.cur;
  const val = (DRAW_VAL[card.t] || 0) * mult;
  let steps = 1;
  let then = null;

  switch (card.t) {
    case 'skip': fx(room, { t: 'skip' }); steps = 2; break;
    case 'skipall': fx(room, { t: 'skipall', pid }); steps = 0; break;
    case '10': steps = 0; break;
    case 'rev':
      room.dir *= -1; fx(room, { t: 'reverse', dir: room.dir });
      steps = aliveList(room).length === 2 ? 2 : 1;
      break;
    case 'd2': case 'd4': case 'wd6': case 'wd10':
      room.pending += val; fx(room, { t: 'pending', n: room.pending });
      break;
    case 'wrev4': case 'wrev8':
      room.dir *= -1; fx(room, { t: 'reverse', dir: room.dir });
      room.pending += val; fx(room, { t: 'pending', n: room.pending });
      break;
    case '0': rotateHands(room); break;
    case '7': {
      const mine = p.hand; p.hand = target.hand; target.hand = mine;
      p.uno = false; target.uno = false;
      fx(room, { t: 'swap', a: p.id, b: target.id });
      hold(room, 1100);
      say(room, `🔄 ${p.name} cambió de mano con ${target.name}`);
      break;
    }
    case 'wroul': {
      const vIdx = stepIdx(room, from, 1);
      const v = room.players[vIdx];
      then = () => {
        room.prompt = { type: 'roulette', pid: v.id, from: pid, ms: CFG.ROULETTE_MS + room.hold };
        room.cont = () => endTurn(room, vIdx, 1);
        fx(room, { t: 'rouletteAsk', pid: v.id, from: pid });
        hold(room, 600);
      };
      break;
    }
    case 'wfinal': {
      const vIdx = stepIdx(room, from, 1);
      const v = room.players[vIdx];
      const n = p.hand.filter(isAction).length;
      const big = n >= 7;
      fx(room, { t: 'final', pid, hand: p.hand.slice(), n, big, victim: v.id });
      hold(room, 3800);
      say(room, `☠️ ¡ATAQUE FINAL de ${p.name}! ${big ? `${v.name} roba ${CFG.MERCY} y todos los demás 5` : `${v.name} roba ${n}`}`);
      if (big) {
        give(room, v, CFG.MERCY, 'final');
        aliveList(room).filter((x) => x.id !== pid && x.id !== v.id).forEach((x) => give(room, x, 5, 'final'));
      } else if (n > 0) give(room, v, n, 'final');
      then = () => endTurn(room, vIdx, 1); // la víctima pierde su turno
      break;
    }
    case 'wdeath':
      fx(room, { t: 'death', pid });
      hold(room, 2800);
      say(room, `💀 ¡MUERTE SÚBITA de ${p.name}! Todos roban hasta tener ${CFG.DEATH_TO}`);
      aliveList(room).forEach((x) => { const need = CFG.DEATH_TO - x.hand.length; if (need > 0) give(room, x, need, 'death'); });
      break;
    default: break; // números y 'disc'/'wdisc' (la mano ya se tocó arriba)
  }

  settle(room, then || (() => endTurn(room, from, steps)));
  return { ok: true };
}

/* ───────────────────────── Robar ───────────────────────── */

function drawAction(room, pid) {
  const err = turnCheck(room, pid);
  if (err) return fail(err);
  const p = byId(room, pid);
  const from = room.cur;

  if (room.pending > 0) { // castigo acumulado: roba todo y pierde el turno
    const n = room.pending;
    room.pending = 0;
    say(room, `${p.name} roba el castigo de +${n} y pierde su turno`);
    fx(room, { t: 'penalty', pid, n });
    give(room, p, n, 'penalty');
    settle(room, () => endTurn(room, from, 1));
    return { ok: true, n };
  }
  if (playableIds(room, p).length) return fail('Tienes una carta que puedes jugar');

  // Sin jugada: roba hasta que salga una jugable (y se queda con todas)
  let n = 0;
  for (let guard = 0; guard < 200; guard++) {
    const c = draw1(room); p.hand.push(c); n++;
    if (canPlay(room, c)) break;
  }
  p.uno = false;
  fx(room, { t: 'draw', pid, n, why: 'seek' });
  hold(room, Math.min(2600, 250 + n * 80));
  say(room, `${p.name} no tenía jugada y robó ${n} carta${n > 1 ? 's' : ''}`);
  settle(room, () => { if (!p.alive) endTurn(room, from, 1); });
  return { ok: true, n };
}

/* ───────────────────────── ¡UNO!, Moneda y decisiones ───────────────────────── */

function pressUno(room, pid) {
  const p = byId(room, pid);
  if (room.phase !== 'play' || !p || !p.alive) return fail('No disponible');
  if (p.hand.length > 2) return fail('Solo puedes decir ¡UNO! con 2 cartas');
  if (p.uno) return { ok: true };
  p.uno = true;
  fx(room, { t: 'uno', pid });
  return { ok: true };
}

function answerMercy(room, pid, use) {
  const pr = room.prompt;
  if (!pr || pr.type !== 'mercy' || pr.pid !== pid) return fail('No hay nada que decidir');
  const p = byId(room, pid);
  const cont = room.cont;
  room.prompt = null; room.cont = null;
  if (use && !p.coin.used) revive(room, p);
  else eliminate(room, p);
  if (cont) cont();
  return { ok: true };
}

/** kind: 'piedad' (reiniciar mano) · 'x2' (armar el doble) · 'x2off' (desarmar) */
function useCoin(room, pid, kind) {
  const p = byId(room, pid);
  if (!p || !p.alive || room.phase !== 'play') return fail('No disponible');
  if (kind === 'piedad' && room.prompt && room.prompt.type === 'mercy' && room.prompt.pid === pid) return answerMercy(room, pid, true);
  if (kind === 'x2off') { p.coin.armed = false; return { ok: true }; }
  if (p.coin.used) return fail('Tu Moneda ya se usó');
  const err = turnCheck(room, pid);
  if (err) return fail(err === 'No es tu turno' ? 'La Moneda se usa en tu turno' : err);
  if (kind === 'piedad') {
    room.pending = 0; // ignora el castigo pendiente
    revive(room, p);
    return { ok: true };
  }
  if (kind === 'x2') {
    if (!p.hand.some(isDraw)) return fail('Necesitas una carta de robo (+2, +4, +6, +8 o +10)');
    p.coin.armed = true;
    fx(room, { t: 'coinArm', pid });
    return { ok: true };
  }
  return fail('Poder desconocido');
}

function rouletteColor(room, pid, color) {
  const pr = room.prompt;
  if (!pr || pr.type !== 'roulette' || pr.pid !== pid) return fail('No hay nada que decidir');
  if (!COLORS.includes(color)) return fail('Elige un color');
  const v = byId(room, pid);
  const cont = room.cont;
  room.prompt = null; room.cont = null;
  const got = [];
  for (let g = 0; g < 120; g++) { const c = draw1(room); got.push(c); if (c.c === color) break; }
  v.hand.push(...got); v.uno = false;
  room.color = color;
  fx(room, { t: 'roulette', pid, color, cards: got });
  hold(room, 900 + got.length * 520);
  say(room, `🎡 ${v.name} eligió ${COLOR_NAME[color]} y robó ${got.length} carta${got.length > 1 ? 's' : ''} hasta que salió`);
  settle(room, cont);
  return { ok: true, n: got.length };
}

/* ───────────────────────── Inteligencia de los bots ───────────────────────── */

const colorCounts = (hand) => {
  const n = { R: 0, B: 0, G: 0, Y: 0 };
  hand.forEach((c) => { if (c.c !== 'W') n[c.c]++; });
  return n;
};
/** El color que más tiene en la mano (o uno al azar si no tiene de color). */
function bestColor(hand) {
  const n = colorCounts(hand);
  const max = Math.max(...COLORS.map((c) => n[c]));
  const top = COLORS.filter((c) => n[c] === max);
  return top[Math.floor(Math.random() * top.length)];
}
/** Víctima de una carta que se juega ahora (la reversa invierte el sentido antes de castigar). */
function victimOf(room, card) {
  let flip = card.t === 'wrev4' || card.t === 'wrev8';
  if (flip && aliveList(room).length === 2) flip = false;
  if (flip) room.dir *= -1;
  const v = room.players[stepIdx(room, room.cur, 1)];
  if (flip) room.dir *= -1;
  return v;
}

function scoreCard(room, p, c) {
  const alive = aliveList(room);
  const others = alive.filter((x) => x !== p);
  const nextP = room.players[stepIdx(room, room.cur, 1)];
  const oppMin = Math.min(...others.map((x) => x.hand.length));
  const same = p.hand.filter((x) => x.c === c.c && c.c !== 'W').length;
  const hitNext = (nextP.hand.length >= 15 ? 4 : 0) + (nextP.hand.length <= 2 ? 6 : 0);
  let s;
  switch (c.t) {
    case '10': case 'skipall': s = 6; break;
    case 'skip': s = nextP.hand.length <= 3 ? 6 : 3; break;
    case 'rev': s = alive.length === 2 ? 5 : 2.5; break;
    case 'disc': s = 4 + same * 1.5; break;
    case 'd2': case 'd4': s = 3 + DRAW_VAL[c.t] / 2 + hitNext; break;
    case 'wd6': case 'wd10': case 'wrev4': case 'wrev8': s = 1.5 + DRAW_VAL[c.t] / 2 + hitNext; break;
    case 'wroul': s = 3.5 + (nextP.hand.length >= 15 ? 4 : 0); break;
    case 'wdisc': s = 2 + Math.max(...Object.values(colorCounts(p.hand))); break;
    case 'wfinal': { const n = p.hand.filter(isAction).length - 1; s = n >= 7 ? 9 : 1.5 + n / 2; break; }
    case 'wdeath': s = p.hand.length >= 15 ? 5 : -3; break;
    case '7': s = oppMin < p.hand.length - 1 ? 5 + (p.hand.length - oppMin) / 2 : -4; break;
    case '0': s = 1; break;
    default: s = 1 + same * 0.3 + Number(c.t) * 0.05;
  }
  return s + Math.random() * 0.6;
}

/**
 * Una decisión de bot (o de jugador que se quedó sin tiempo) para el jugador en turno.
 * Devuelve el resultado de la acción realizada; se puede llamar de nuevo mientras siga siendo su turno.
 */
function autoMove(room, pid) {
  const p = byId(room, pid);
  if (!p || room.phase !== 'play' || room.prompt) return fail('Nada que hacer');
  if (room.players[room.cur].id !== pid) return fail('No es su turno');

  if (p.hand.length === 2 && !p.uno) pressUno(room, pid);
  const alive = aliveList(room);

  // Moneda de Piedad: si se acerca a la eliminación o el castigo lo mataría
  if (!p.coin.used && (p.hand.length >= 21 || (room.pending > 0 && p.hand.length + room.pending >= CFG.MERCY && !p.hand.some(isDraw)))) {
    return useCoin(room, pid, 'piedad');
  }

  if (room.pending > 0) {
    const draws = p.hand.filter(isDraw);
    if (!draws.length) return drawAction(room, pid);
    // Apila: una que remate (la víctima llega a 25) o, si no, la más chica
    const kill = draws.filter((c) => victimOf(room, c).hand.length + room.pending + DRAW_VAL[c.t] >= CFG.MERCY)
      .sort((a, b) => DRAW_VAL[a.t] - DRAW_VAL[b.t])[0];
    const pick = kill || draws.sort((a, b) => DRAW_VAL[a.t] - DRAW_VAL[b.t])[0];
    return botPlay(room, p, pick);
  }

  const playable = p.hand.filter((c) => canPlay(room, c));
  if (!playable.length) return drawAction(room, pid);
  let best = null, bs = -1e9;
  playable.forEach((c) => { const s = scoreCard(room, p, c); if (s > bs) { bs = s; best = c; } });
  return botPlay(room, p, best);
}

function botPlay(room, p, card) {
  const prm = { id: card.id };
  const rest = p.hand.filter((c) => c.id !== card.id);
  if (card.c === 'W' && card.t !== 'wroul') prm.color = card.t === 'wdisc' ? bestColor(rest) : bestColor(rest);
  if (card.t === '7') {
    const others = aliveList(room).filter((x) => x.id !== p.id).sort((a, b) => a.hand.length - b.hand.length);
    prm.target = others[0].id;
  }
  // Moneda SIN PIEDAD: para rematar o, a veces, con un robo grande
  if (isDraw(card) && !p.coin.used && !p.coin.armed) {
    const v = victimOf(room, card);
    const val = DRAW_VAL[card.t];
    const normal = v.hand.length + room.pending + val >= CFG.MERCY;
    const doubled = v.hand.length + room.pending + val * 2 >= CFG.MERCY;
    if ((doubled && !normal) || (val >= 6 && Math.random() < 0.25 && v.hand.length >= 10)) {
      const r = useCoin(room, p.id, 'x2');
      if (r.ok) return r;
    }
  }
  return play(room, p.id, prm);
}

/** Decisión de un bot (o de un jugador que no contestó) cuando le toca elegir color en la Ruleta. */
function autoRoulette(room) {
  const pr = room.prompt;
  if (!pr || pr.type !== 'roulette') return fail('Nada que decidir');
  const v = byId(room, pr.pid);
  // El color con más cartas todavía en el mazo sale antes
  const n = { R: 0, B: 0, G: 0, Y: 0 };
  room.draw.forEach((c) => { if (c.c !== 'W') n[c.c]++; });
  const mine = colorCounts(v.hand);
  const max = Math.max(...COLORS.map((c) => n[c] - mine[c] * 0.2));
  const top = COLORS.filter((c) => n[c] - mine[c] * 0.2 === max);
  return rouletteColor(room, pr.pid, top[Math.floor(Math.random() * top.length)]);
}

/* ───────────────────────── Estado para los clientes ───────────────────────── */

function publicState(room) {
  const cur = room.phase === 'play' ? room.players[room.cur] : null;
  return {
    code: room.code, mode: room.mode, phase: room.phase,
    players: room.players.map((p, i) => ({
      id: p.id, name: p.name, avatar: p.avatar, seat: i, bot: !!p.bot, alive: p.alive,
      count: p.hand.length, uno: !!p.uno && p.hand.length <= 2,
      coinUsed: !!p.coin.used, connected: p.bot || p.connected !== false,
    })),
    cur: cur ? cur.id : null,
    dir: room.dir, color: room.color, top: room.top || null,
    pending: room.pending, drawCount: room.draw.length, discardCount: room.discard.length,
    prompt: room.prompt ? { type: room.prompt.type, pid: room.prompt.pid, from: room.prompt.from || null, n: room.prompt.n || 0, ms: room.prompt.ms } : null,
    winner: room.winner, turn: room.turnNo, log: room.log.slice(-8),
  };
}

function privateState(room, pid) {
  const p = byId(room, pid);
  if (!p) return null;
  const myTurn = room.phase === 'play' && p.alive && !room.prompt && room.players[room.cur].id === pid;
  const playable = room.phase === 'play' && p.alive && room.players[room.cur].id === pid && !room.prompt ? playableIds(room, p) : [];
  return {
    id: p.id, hand: p.hand, alive: p.alive, myTurn, playable,
    canDraw: myTurn && (room.pending > 0 || !playable.length),
    mustTake: myTurn ? room.pending : 0,
    coin: { used: !!p.coin.used, armed: !!p.coin.armed, kind: p.coin.kind },
    canX2: myTurn && !p.coin.used && p.hand.some(isDraw),
    canPiedad: myTurn && !p.coin.used,
    uno: !!p.uno, unoBtn: p.alive && p.hand.length === 2 && !p.uno,
  };
}

module.exports = {
  CFG, COLORS, COLOR_NAME, DRAW_VAL, isDraw, isNumber, isAction, cardName,
  buildDeck, draw1, canPlay, playableIds, stepIdx, aliveList, byId,
  start, play, drawAction, pressUno, useCoin, answerMercy, rouletteColor,
  autoMove, autoRoulette, publicState, privateState,
};
