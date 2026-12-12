'use strict';

/**
 * ═══════════════════════════════════════════════
 *  GOLDEN TRIVIA SHOW — PAQUETE: ESPAÑOL
 * ═══════════════════════════════════════════════
 *  Ortografía, gramática, vocabulario y literatura en español.
 *  Se carga solo (archivo `trivia-questions-*.js`). Para quitarlo, borra el archivo.
 *  Formato: Q(categoria, nivel, pregunta, opciones, correcta)  ·  correcta = índice (desde 0).
 */

const Q = (categoria, nivel, pregunta, opciones, correcta) => ({ categoria, nivel, pregunta, opciones, correcta });
const ESP = 'Español';

module.exports = [
  /* ═══════ FÁCIL ═══════ */
  Q(ESP, 'facil', '¿Cuál de estas palabras está bien escrita?', ['Examen', 'Exámen', 'Eksamen', 'Examén'], 0),
  Q(ESP, 'facil', '¿Cuál es un sinónimo de «feliz»?', ['Triste', 'Enojado', 'Contento', 'Cansado'], 2),
  Q(ESP, 'facil', '¿Cuál es el antónimo de «grande»?', ['Alto', 'Pequeño', 'Ancho', 'Fuerte'], 1),
  Q(ESP, 'facil', '¿Cuántas letras tiene el abecedario español según la RAE?', ['24', '25', '26', '27'], 3),
  Q(ESP, 'facil', '¿Cuál es el plural de «lápiz»?', ['Lápices', 'Lápizes', 'Lápiz', 'Lapises'], 0),
  Q(ESP, 'facil', '¿Qué tipo de palabra es «rápidamente»?', ['Sustantivo', 'Adverbio', 'Adjetivo', 'Pronombre'], 1),
  Q(ESP, 'facil', '¿Cuál es el femenino de «actor»?', ['Actora', 'Actrisa', 'Actriz', 'Actorina'], 2),
  Q(ESP, 'facil', '¿Qué signo se escribe al inicio de una pregunta en español?', ['¿', '¡', '«', '¬'], 0),
  Q(ESP, 'facil', '¿Cuál de estas palabras es aguda?', ['Árbol', 'Canción', 'Teléfono', 'Mesa'], 1),
  Q(ESP, 'facil', '¿Cuál es el diminutivo de «perro»?', ['Perrote', 'Perrazo', 'Perrito', 'Perruno'], 2),
  Q(ESP, 'facil', '¿Cuál es el verbo en la oración «Ana canta bonito»?', ['Ana', 'Bonito', 'Canta', 'Ellos'], 2),
  Q(ESP, 'facil', '¿Cuál de estas palabras es un sustantivo?', ['Correr', 'Azul', 'Ciudad', 'Rápido'], 2),
  Q(ESP, 'facil', '¿Cuántas sílabas tiene la palabra «murciélago»?', ['3', '4', '5', '6'], 1),
  Q(ESP, 'facil', '¿Cuál es el antónimo de «subir»?', ['Bajar', 'Saltar', 'Correr', 'Caminar'], 0),
  Q(ESP, 'facil', '¿Cómo se llaman los tres puntos seguidos (…)?', ['Puntos finales', 'Comillas', 'Puntos suspensivos', 'Dos puntos'], 2),
  Q(ESP, 'facil', '¿Quién escribió «Don Quijote de la Mancha»?', ['Miguel de Cervantes', 'Lope de Vega', 'Pablo Neruda', 'Octavio Paz'], 0),
  Q(ESP, 'facil', '¿Cuál es el aumentativo de «casa»?', ['Casita', 'Casona', 'Casilla', 'Casero'], 1),
  Q(ESP, 'facil', '¿Cuál es el plural de «pez»?', ['Pezes', 'Pezos', 'Peces', 'Pez'], 2),
  Q(ESP, 'facil', '¿Cómo se llama el libro donde se buscan los significados de las palabras?', ['Atlas', 'Diccionario', 'Enciclopedia de mapas', 'Almanaque'], 1),
  Q(ESP, 'facil', '¿Cuál es el femenino de «rey»?', ['Reyna', 'Reya', 'Reina', 'Reyesa'], 2),

  /* ═══════ MEDIO ═══════ */
  Q(ESP, 'medio', '¿Qué figura literaria es «Tus ojos son dos luceros»?', ['Metáfora', 'Símil', 'Hipérbole', 'Onomatopeya'], 0),
  Q(ESP, 'medio', '¿Qué figura literaria es «Eres lento como una tortuga»?', ['Metáfora', 'Personificación', 'Símil', 'Ironía'], 2),
  Q(ESP, 'medio', '¿Qué figura literaria es «Te lo he dicho mil veces»?', ['Hipérbole', 'Metáfora', 'Símil', 'Aliteración'], 0),
  Q(ESP, 'medio', '¿Cuál de estas frases es la correcta?', ['Hubieron muchas fiestas', 'Habían muchas fiestas', 'Hubo muchas fiestas', 'Hubieran muchas fiestas'], 2),
  Q(ESP, 'medio', '¿Cuál de estas palabras está bien acentuada?', ['Azúcar', 'Azucar', 'Azúcár', 'Ázucar'], 0),
  Q(ESP, 'medio', '¿Cuál es la forma correcta en la frase «___ si llegas temprano»?', ['Haber', 'A ver', 'Aver', 'Haver'], 1),
  Q(ESP, 'medio', '¿Cuál es el participio del verbo «romper»?', ['Rompido', 'Rompado', 'Roto', 'Rompo'], 2),
  Q(ESP, 'medio', '¿Cuál es la forma correcta del verbo «caber» en «yo ___»?', ['Cabo', 'Quepo', 'Cupo', 'Cabí'], 1),
  Q(ESP, 'medio', '¿Cuál de estas palabras es un pronombre?', ['Mesa', 'Correr', 'Ella', 'Bonito'], 2),
  Q(ESP, 'medio', '¿Quién escribió «Cien años de soledad»?', ['Mario Vargas Llosa', 'Gabriel García Márquez', 'Julio Cortázar', 'Carlos Fuentes'], 1),
  Q(ESP, 'medio', '¿Quién escribió la novela «Pedro Páramo»?', ['Juan Rulfo', 'Octavio Paz', 'Juan José Arreola', 'Carlos Fuentes'], 0),
  Q(ESP, 'medio', '¿Qué poetisa mexicana del siglo XVII escribió «Primero sueño»?', ['Rosario Castellanos', 'Sor Juana Inés de la Cruz', 'Frida Kahlo', 'Elena Poniatowska'], 1),
  Q(ESP, 'medio', '¿Quién escribió «El laberinto de la soledad»?', ['Octavio Paz', 'Juan Rulfo', 'Alfonso Reyes', 'Jaime Sabines'], 0),
  Q(ESP, 'medio', '¿En qué modo verbal está «Ojalá llueva mañana»?', ['Indicativo', 'Imperativo', 'Infinitivo', 'Subjuntivo'], 3),
  Q(ESP, 'medio', '¿Cuál de estas palabras es esdrújula?', ['Mágico', 'Camión', 'Lápiz', 'Árbol'], 0),
  Q(ESP, 'medio', '¿Cuál de estas palabras es homófona de «hola»?', ['Hora', 'Ola', 'Hojas', 'Olla'], 1),
  Q(ESP, 'medio', '¿Cuál es un sinónimo de «efímero»?', ['Eterno', 'Brillante', 'Lento', 'Pasajero'], 3),
  Q(ESP, 'medio', '¿Cuál es el antónimo de «generoso»?', ['Tacaño', 'Amable', 'Valiente', 'Humilde'], 0),
  Q(ESP, 'medio', '¿Quién escribió «Rimas y leyendas»?', ['Federico García Lorca', 'Gustavo Adolfo Bécquer', 'Antonio Machado', 'Rubén Darío'], 1),

  /* ═══════ FINAL (se usan 2 opciones) ═══════ */
  Q(ESP, 'final', '¿Cuál de estas obras NO es de Gabriel García Márquez?', ['Pedro Páramo', 'Cien años de soledad', 'Crónica de una muerte anunciada'], 0),
  Q(ESP, 'final', '¿Cuál de estas formas de escribir «lleno de vitalidad» es la correcta?', ['Exuberante', 'Exhuberante', 'Exuverante'], 0),
  Q(ESP, 'final', '¿Cuál es el plural de «régimen»?', ['Regímenes', 'Régimenes', 'Regimenes'], 0),
  Q(ESP, 'final', '¿A qué género literario pertenece «La Odisea»?', ['Épico', 'Lírico', 'Dramático'], 0),
  Q(ESP, 'final', '¿Cuál de estas oraciones es la correcta?', ['Habían muchas personas', 'Había muchas personas', 'Habrían muchas personas'], 1),

  /* ═══════ BONUS ═══════ */
  Q(ESP, 'bonus', '¿Cuál es el antónimo de «día»?', ['Noche', 'Tarde', 'Mañana', 'Hora'], 0),
  Q(ESP, 'bonus', '¿Qué palabra rima con «corazón»?', ['Canción', 'Camino', 'Casa', 'Cuento'], 0),
  Q(ESP, 'bonus', '¿Cuántas vocales tiene el abecedario español?', ['4', '5', '6', '7'], 1),
  Q(ESP, 'bonus', '¿Qué letra del abecedario viene después de la «m»?', ['L', 'Ñ', 'N', 'O'], 2),
  Q(ESP, 'bonus', '¿Cuál es la letra que no se pronuncia en la mayoría de las palabras en español?', ['H', 'J', 'S', 'R'], 0),
  Q(ESP, 'bonus', '¿Cuál es el plural de «luz»?', ['Luzes', 'Luces', 'Luzs', 'Lúces'], 1),
  Q(ESP, 'bonus', '¿Cómo se llama el signo «¡ !»?', ['Interrogación', 'Admiración', 'Paréntesis', 'Guion'], 1),
  Q(ESP, 'bonus', '¿Qué es un sinónimo de «rápido»?', ['Veloz', 'Lento', 'Pesado', 'Débil'], 0),
];
