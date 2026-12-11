'use strict';

/**
 * ═══════════════════════════════════════════════════════════════════
 *  GOLDEN TRIVIA SHOW — BANCO DE PREGUNTAS
 * ═══════════════════════════════════════════════════════════════════
 *  Cada pregunta tiene esta forma:
 *
 *    { categoria, nivel, pregunta, opciones, correcta }
 *
 *  • categoria : texto libre (aparece en los botones de votación).
 *  • nivel     : 'facil'  → rondas 1-4   (se usan 4 opciones)
 *                'medio'  → rondas 5-7   (se usan 3 opciones)
 *                'final'  → ronda 8      (se usan 2 opciones)
 *                'bonus'  → Ronda Bonus Relámpago (2 a 4 opciones)
 *  • pregunta  : el enunciado.
 *  • opciones  : arreglo de textos.
 *  • correcta  : índice de la opción correcta, EMPEZANDO EN 0
 *                (0 = A, 1 = B, 2 = C, 3 = D).
 *                También se acepta la letra ('A', 'B'…) o el texto exacto.
 *
 *  Notas para pegar tu banco completo de 93 preguntas:
 *  - Si una pregunta trae MÁS opciones de las que pide su nivel
 *    (por ejemplo 4 opciones en nivel 'medio'), el servidor conserva la
 *    correcta y descarta al azar las incorrectas que sobren.
 *  - Si trae MENOS opciones de las necesarias, se ignora y se avisa en consola.
 *  - El servidor baraja el orden de las opciones en cada partida, así que
 *    la correcta no tiene que ir en una posición concreta.
 *  - Para tener variedad de categorías conviene que cada nivel tenga al
 *    menos 3 categorías distintas.
 */

module.exports = [
  /* ───────────── FÁCIL (4 opciones) ───────────── */
  {
    categoria: 'Geografía',
    nivel: 'facil',
    pregunta: '¿Cuál es el océano más grande del mundo?',
    opciones: ['Atlántico', 'Índico', 'Pacífico', 'Ártico'],
    correcta: 2,
  },
  {
    categoria: 'Ciencia',
    nivel: 'facil',
    pregunta: '¿Qué planeta es conocido como el «Planeta Rojo»?',
    opciones: ['Venus', 'Marte', 'Júpiter', 'Mercurio'],
    correcta: 1,
  },
  {
    categoria: 'Historia',
    nivel: 'facil',
    pregunta: '¿En qué país se encuentran las pirámides de Giza?',
    opciones: ['México', 'Perú', 'Egipto', 'India'],
    correcta: 2,
  },
  {
    categoria: 'Deportes',
    nivel: 'facil',
    pregunta: '¿Cuántos jugadores tiene cada equipo en la cancha durante un partido de fútbol?',
    opciones: ['9', '10', '11', '12'],
    correcta: 2,
  },

  /* ───────────── MEDIO (3 opciones) ───────────── */
  {
    categoria: 'Ciencia',
    nivel: 'medio',
    pregunta: '¿Cuál es el símbolo químico del oro?',
    opciones: ['Ag', 'Au', 'Fe'],
    correcta: 1,
  },
  {
    categoria: 'Geografía',
    nivel: 'medio',
    pregunta: '¿Cuál es la capital de Australia?',
    opciones: ['Sídney', 'Melbourne', 'Canberra'],
    correcta: 2,
  },
  {
    categoria: 'Arte',
    nivel: 'medio',
    pregunta: '¿Quién pintó «La noche estrellada»?',
    opciones: ['Claude Monet', 'Vincent van Gogh', 'Pablo Picasso'],
    correcta: 1,
  },
  {
    categoria: 'Historia',
    nivel: 'medio',
    pregunta: '¿En qué año llegó Cristóbal Colón a América por primera vez?',
    opciones: ['1453', '1492', '1521'],
    correcta: 1,
  },

  /* ───────────── FINAL: TODO O NADA (2 opciones) ───────────── */
  {
    categoria: 'Ciencia',
    nivel: 'final',
    pregunta: '¿Cuál es el hueso más largo del cuerpo humano?',
    opciones: ['Fémur', 'Tibia'],
    correcta: 0,
  },
  {
    categoria: 'Geografía',
    nivel: 'final',
    pregunta: '¿Cuál es el país más grande del mundo por superficie?',
    opciones: ['Canadá', 'Rusia'],
    correcta: 1,
  },

  /* ───────────── BONUS RELÁMPAGO ───────────── */
  {
    categoria: 'Cultura general',
    nivel: 'bonus',
    pregunta: '¿Cuántos colores tiene el arcoíris tradicional?',
    opciones: ['5', '6', '7', '8'],
    correcta: 2,
  },
  {
    categoria: 'Naturaleza',
    nivel: 'bonus',
    pregunta: '¿Cuál es el animal terrestre más rápido del mundo?',
    opciones: ['León', 'Guepardo', 'Caballo', 'Avestruz'],
    correcta: 1,
  },
];
