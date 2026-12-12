'use strict';

/**
 * ═══════════════════════════════════════════════
 *  GOLDEN TRIVIA SHOW — PAQUETE: MATEMÁTICAS
 * ═══════════════════════════════════════════════
 *  Se carga solo (archivo `trivia-questions-*.js`). Para quitarlo, borra el archivo.
 *  Las respuestas numéricas se calcularon con código para que sean exactas.
 *  Formato: Q(categoria, nivel, pregunta, opciones, correcta)  ·  correcta = índice (desde 0).
 */

const Q = (categoria, nivel, pregunta, opciones, correcta) => ({ categoria, nivel, pregunta, opciones, correcta });
const MAT = 'Matemáticas';

module.exports = [
  Q(MAT, 'facil', "¿Cuánto es 7 × 8?", ["56", "54", "63", "48"], 0),
  Q(MAT, 'facil', "¿Cuánto es 144 ÷ 12?", ["11", "12", "14", "13"], 1),
  Q(MAT, 'facil', "¿Cuánto es 15 + 27?", ["41", "43", "42", "52"], 2),
  Q(MAT, 'facil', "¿Cuántos lados tiene un hexágono?", ["5", "7", "8", "6"], 3),
  Q(MAT, 'facil', "¿Cuánto es la mitad de 250?", ["125", "120", "150", "115"], 0),
  Q(MAT, 'facil', "¿Cuánto es 9 × 9?", ["72", "81", "90", "99"], 1),
  Q(MAT, 'facil', "¿Cuánto es 100 − 37?", ["73", "67", "63", "53"], 2),
  Q(MAT, 'facil', "¿Cuántos grados suman los ángulos interiores de un triángulo?", ["90°", "270°", "360°", "180°"], 3),
  Q(MAT, 'facil', "¿Qué número sigue en la secuencia 2, 4, 8, 16, …?", ["32", "24", "30", "36"], 0),
  Q(MAT, 'facil', "¿Cuál es el número primo más pequeño?", ["0", "2", "1", "3"], 1),
  Q(MAT, 'facil', "¿Cuánto es el 10 % de 200?", ["10", "2", "20", "100"], 2),
  Q(MAT, 'facil', "¿Cuánto es 5 al cuadrado (5²)?", ["10", "15", "30", "25"], 3),
  Q(MAT, 'facil', "¿Cuántos centímetros hay en un metro?", ["100", "10", "60", "1,000"], 0),
  Q(MAT, 'facil', "¿Cuánto es 3/4 de 20?", ["12", "15", "5", "16"], 1),
  Q(MAT, 'facil', "¿Cuántos minutos hay en una hora y media?", ["80", "100", "90", "75"], 2),
  Q(MAT, 'facil', "¿Qué figura tiene 4 lados iguales y 4 ángulos rectos?", ["Triángulo", "Círculo", "Trapecio", "Cuadrado"], 3),
  Q(MAT, 'facil', "¿Cuánto es 25 × 4?", ["100", "80", "125", "90"], 0),
  Q(MAT, 'facil', "¿Cuántos días tiene un año bisiesto?", ["365", "366", "364", "367"], 1),
  Q(MAT, 'facil', "¿Qué número representa el número romano XV?", ["14", "16", "15", "25"], 2),
  Q(MAT, 'facil', "¿Cuánto es el doble de 35?", ["60", "75", "65", "70"], 3),
  Q(MAT, 'medio', "¿Cuánto es la raíz cuadrada de 169?", ["13", "12", "14", "17"], 0),
  Q(MAT, 'medio', "¿Cuánto es el 15 % de 80?", ["10", "12", "15", "8"], 1),
  Q(MAT, 'medio', "¿Cuánto es 2¹⁰ (2 elevado a la 10)?", ["512", "1,000", "1,024", "2,048"], 2),
  Q(MAT, 'medio', "Un rectángulo mide 9 cm de largo y 6 cm de ancho. ¿Cuál es su área?", ["30 cm²", "15 cm²", "108 cm²", "54 cm²"], 3),
  Q(MAT, 'medio', "Un cuadrado tiene lados de 7 cm. ¿Cuál es su perímetro?", ["28 cm", "14 cm", "49 cm", "21 cm"], 0),
  Q(MAT, 'medio', "¿Qué fracción es equivalente a 3/4?", ["4/5", "6/8", "6/9", "5/8"], 1),
  Q(MAT, 'medio', "¿Cuál de estos números es primo?", ["21", "27", "29", "33"], 2),
  Q(MAT, 'medio', "¿Cuál es el máximo común divisor de 12 y 18?", ["3", "9", "36", "6"], 3),
  Q(MAT, 'medio', "¿Cuál es el mínimo común múltiplo de 4 y 6?", ["12", "24", "10", "8"], 0),
  Q(MAT, 'medio', "En un triángulo rectángulo los catetos miden 5 y 12. ¿Cuánto mide la hipotenusa?", ["17", "13", "15", "10"], 1),
  Q(MAT, 'medio', "¿Cuánto es 5! (5 factorial)?", ["25", "60", "120", "24"], 2),
  Q(MAT, 'medio', "Si 3x + 5 = 20, ¿cuánto vale x?", ["3", "7", "8", "5"], 3),
  Q(MAT, 'medio', "¿Cuánto es (−4) × (−6)?", ["24", "−24", "−10", "10"], 0),
  Q(MAT, 'medio', "¿Cuántos grados suman los ángulos interiores de un cuadrilátero?", ["180°", "360°", "270°", "540°"], 1),
  Q(MAT, 'medio', "¿A cuánto equivale 3/8 en decimal?", ["0.35", "0.425", "0.375", "0.25"], 2),
  Q(MAT, 'medio', "Un triángulo tiene base de 10 cm y altura de 6 cm. ¿Cuál es su área?", ["60 cm²", "16 cm²", "15 cm²", "30 cm²"], 3),
  Q(MAT, 'medio', "¿Cuántas diagonales tiene un pentágono?", ["5", "3", "7", "10"], 0),
  Q(MAT, 'medio', "¿Cuál es el volumen de un cubo de 4 cm de arista?", ["16 cm³", "64 cm³", "48 cm³", "24 cm³"], 1),
  Q(MAT, 'medio', "Un artículo cuesta $500 y tiene 20 % de descuento. ¿Cuánto pagarás?", ["$480", "$450", "$400", "$100"], 2),
  Q(MAT, 'medio', "¿Cuál es la media (promedio) de 4, 8 y 12?", ["6", "9", "12", "8"], 3),
  Q(MAT, 'final', "¿Cuál es el valor de i² en los números complejos (i = unidad imaginaria)?", ["−1", "1", "0"], 0),
  Q(MAT, 'final', "¿Cuántos números primos hay entre 1 y 20?", ["7", "8", "9"], 1),
  Q(MAT, 'final', "¿Cuánto suman todos los números enteros del 1 al 100?", ["5,000", "5,500", "5,050"], 2),
  Q(MAT, 'final', "¿Cuánto es 0! (cero factorial)?", ["1", "0", "No existe"], 0),
  Q(MAT, 'final', "¿Cuántas caras tiene un dodecaedro?", ["10", "12", "20"], 1),
  Q(MAT, 'final', "¿Cuál es el siguiente número de la sucesión de Fibonacci: 1, 1, 2, 3, 5, 8, …?", ["11", "15", "13"], 2),
  Q(MAT, 'bonus', "¿Cuántos lados tiene un octágono?", ["8", "6", "7", "10"], 0),
  Q(MAT, 'bonus', "¿Cuánto es 6 × 7?", ["36", "42", "48", "49"], 1),
  Q(MAT, 'bonus', "¿Cuánto es 1,000 ÷ 8?", ["120", "150", "125", "100"], 2),
  Q(MAT, 'bonus', "¿Cuánto es 11 × 11?", ["111", "112", "131", "121"], 3),
  Q(MAT, 'bonus', "¿Cuántos ceros tiene un millón?", ["6", "5", "7", "9"], 0),
  Q(MAT, 'bonus', "¿Cuánto es 2 + 2 × 2?", ["8", "6", "4", "10"], 1),
  Q(MAT, 'bonus', "¿Qué figura tiene tres lados?", ["Cuadrado", "Círculo", "Triángulo", "Pentágono"], 2),
  Q(MAT, 'bonus', "¿Cuánto es el doble de 48?", ["86", "98", "94", "96"], 3),
];
