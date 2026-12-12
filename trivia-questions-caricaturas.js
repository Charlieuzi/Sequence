'use strict';

/**
 * ═══════════════════════════════════════════════
 *  GOLDEN TRIVIA SHOW — PAQUETE: CARICATURAS (de los 90 en adelante)
 * ═══════════════════════════════════════════════
 *  Nombres como se conocen en Latinoamérica.
 *  Se carga solo (archivo `trivia-questions-*.js`). Para quitarlo, borra el archivo.
 *  Formato: Q(categoria, nivel, pregunta, opciones, correcta)  ·  correcta = índice (desde 0).
 */

const Q = (categoria, nivel, pregunta, opciones, correcta) => ({ categoria, nivel, pregunta, opciones, correcta });
const CAR = 'Caricaturas';

module.exports = [
  /* ═══════ FÁCIL ═══════ */
  Q(CAR, 'facil', '¿En qué lugar vive Bob Esponja?', ['Isla Coral', 'Fondo de Bikini', 'Atlantis', 'Arrecife Azul'], 1),
  Q(CAR, 'facil', '¿Qué animal es Patricio, el mejor amigo de Bob Esponja?', ['Un cangrejo', 'Un pulpo', 'Una estrella de mar', 'Una ardilla'], 2),
  Q(CAR, 'facil', '¿Cómo se llaman las tres Chicas Superpoderosas?', ['Bombón, Burbuja y Bellota', 'Rosa, Violeta y Margarita', 'Lola, Lana y Lucy', 'Mía, Lía y Gía'], 0),
  Q(CAR, 'facil', '¿Cuál es el villano más famoso de Las Chicas Superpoderosas?', ['Mojo Jojo', 'Plankton', 'Rey Helado', 'Dr. Doofenshmirtz'], 0),
  Q(CAR, 'facil', 'En Los Simpson, ¿cómo se llama el papá de la familia?', ['Bart', 'Homero', 'Ned', 'Moe'], 1),
  Q(CAR, 'facil', '¿De qué color es la piel de los personajes de Los Simpson?', ['Azul', 'Verde', 'Rosa', 'Amarilla'], 3),
  Q(CAR, 'facil', 'En Los Padrinos Mágicos, ¿cómo se llama el niño protagonista?', ['Timmy Turner', 'Dexter', 'Johnny Bravo', 'Arnold'], 0),
  Q(CAR, 'facil', 'En El laboratorio de Dexter, ¿cómo se llama la hermana de Dexter?', ['Debbie', 'Dee Dee', 'Didi', 'Dora'], 1),
  Q(CAR, 'facil', 'En Ben 10, ¿cómo se llama el reloj que le permite a Ben transformarse?', ['Omnitrix', 'Ultratrix', 'Hypertrix', 'Cronotrix'], 0),
  Q(CAR, 'facil', 'En Hora de Aventura, ¿qué animal es Jake?', ['Un gato', 'Un perro', 'Un zorro', 'Un lobo'], 1),
  Q(CAR, 'facil', 'En Rick y Morty, ¿cómo se llama la hermana mayor de Morty?', ['Beth', 'Jessica', 'Tammy', 'Summer'], 3),
  Q(CAR, 'facil', 'En Phineas y Ferb, ¿qué animal es Perry, la mascota de la familia?', ['Un ornitorrinco', 'Un castor', 'Un pato', 'Un perro'], 0),
  Q(CAR, 'facil', 'En Gravity Falls, ¿cómo se llaman los gemelos protagonistas?', ['Dipper y Mabel', 'Phineas y Ferb', 'Finn y Fionna', 'Ed y Eddy'], 0),
  Q(CAR, 'facil', 'En Los Jóvenes Titanes, ¿cómo se llama el chico que se convierte en animales?', ['Cyborg', 'Robin', 'Chico Bestia', 'Flash'], 2),
  Q(CAR, 'facil', 'En Aventuras en pañales, ¿cómo se llama el bebé líder del grupo?', ['Chuckie', 'Tommy Pickles', 'Phil', 'Dil'], 1),
  Q(CAR, 'facil', 'En Avatar: la leyenda de Aang, ¿cuántos elementos controlan los maestros?', ['2', '3', '4', '5'], 2),
  Q(CAR, 'facil', '¿Cómo se llama el jefe avaro de Bob Esponja, dueño del Crustáceo Cascarudo?', ['Plankton', 'Calamardo', 'Don Cangrejo', 'Gary'], 2),
  Q(CAR, 'facil', 'En Steven Universe, ¿qué tipo de seres son Perla, Amatista y Garnet?', ['Robots', 'Gemas', 'Fantasmas', 'Hadas'], 1),
  Q(CAR, 'facil', 'En Peppa Pig, ¿cómo se llama el hermanito de Peppa?', ['Danny', 'George', 'Richard', 'Freddy'], 1),
  Q(CAR, 'facil', 'En El increíble mundo de Gumball, ¿qué animal es Gumball?', ['Un perro', 'Un conejo', 'Un gato', 'Un ratón'], 2),

  /* ═══════ MEDIO ═══════ */
  Q(CAR, 'medio', 'En Bob Esponja, ¿cómo se llama el restaurante donde trabaja Bob?', ['Crustáceo Cascarudo', 'Balde de Carnada', 'Cangreburger Express', 'Fondo Burger'], 0),
  Q(CAR, 'medio', '¿Qué fórmula intenta robar Plankton en Bob Esponja?', ['La de la Cangreburger', 'La del helado', 'La de la pizza', 'La del refresco'], 0),
  Q(CAR, 'medio', 'En Bob Esponja, ¿cuál es el trabajo de Calamardo en el restaurante?', ['Cocinero', 'Cajero', 'Mesero', 'Gerente'], 1),
  Q(CAR, 'medio', 'En Los Padrinos Mágicos, ¿cómo se llaman los padrinos de Timmy?', ['Cosmo y Wanda', 'Timmy y Tommy', 'Poof y Juandissimo', 'Hugo y Laverne'], 0),
  Q(CAR, 'medio', 'En Hora de Aventura, ¿qué villano secuestra princesas?', ['El Lich', 'Rey Helado', 'Gunter', 'Magic Man'], 1),
  Q(CAR, 'medio', 'En Rick y Morty, ¿cuál es el apellido de Rick?', ['Smith', 'Sánchez', 'Pickles', 'Wong'], 1),
  Q(CAR, 'medio', 'En Phineas y Ferb, ¿cómo se llama el malvado científico que odia a Perry?', ['Doctor Doofenshmirtz', 'Doctor Flug', 'Doctor Eggman', 'Doctor Hugo'], 0),
  Q(CAR, 'medio', 'En Los Simpson, ¿cómo se llama el millonario dueño de la planta nuclear?', ['Sr. Burns', 'Moe', 'Krusty', 'Flanders'], 0),
  Q(CAR, 'medio', '¿En qué ciudad viven Los Simpson?', ['Shelbyville', 'Springfield', 'Quahog', 'Bikini Bottom'], 1),
  Q(CAR, 'medio', 'En Avatar: la leyenda de Aang, ¿cómo se llama el hermano de Katara?', ['Sokka', 'Zuko', 'Toph', 'Iroh'], 0),
  Q(CAR, 'medio', 'En Avatar: la leyenda de Aang, ¿cómo se llama el príncipe desterrado de la Nación del Fuego?', ['Zuko', 'Ozai', 'Aang', 'Jet'], 0),
  Q(CAR, 'medio', 'En Coraje, el perro cobarde, ¿cómo se llama la señora que lo cuida?', ['Muriel', 'Marge', 'Doña Florinda', 'Edna'], 0),
  Q(CAR, 'medio', 'En ¡Oye Arnold!, ¿cómo se llama el mejor amigo de Arnold?', ['Helga', 'Gerald', 'Harold', 'Stinky'], 1),
  Q(CAR, 'medio', '¿Qué intentan hacer cada noche Pinky y Cerebro?', ['Conquistar el mundo', 'Ganar un concurso', 'Escapar del laboratorio', 'Cocinar queso'], 0),
  Q(CAR, 'medio', 'En Ed, Edd y Eddy, ¿qué intentan comprar los protagonistas con el dinero que consiguen?', ['Videojuegos', 'Caramelos', 'Bicicletas', 'Helados'], 1),
  Q(CAR, 'medio', 'En Aventuras en pañales, ¿cómo se llama la prima mandona de Tommy?', ['Angélica', 'Susie', 'Lila', 'Charlotte'], 0),
  Q(CAR, 'medio', 'En Bluey, ¿qué animal es la protagonista?', ['Una gata', 'Una perra', 'Una zorra', 'Una coneja'], 1),
  Q(CAR, 'medio', 'En Una casa de locos (The Loud House), ¿cuántas hermanas tiene Lincoln?', ['5', '8', '10', '12'], 2),
  Q(CAR, 'medio', 'En Bob Esponja, ¿cómo se llama la ardilla científica de Texas?', ['Arenita Mejillas', 'Pearl', 'Karen', 'Medusa'], 0),

  /* ═══════ FINAL (se usan 2 opciones) ═══════ */
  Q(CAR, 'final', '¿En qué año se estrenó Los Simpson como serie propia?', ['1989', '1987', '1992'], 0),
  Q(CAR, 'final', '¿Quién creó Bob Esponja?', ['Stephen Hillenburg', 'Craig McCracken', 'Matt Groening'], 0),
  Q(CAR, 'final', '¿Quién creó Hora de Aventura?', ['Pendleton Ward', 'Rebecca Sugar', 'Alex Hirsch'], 0),
  Q(CAR, 'final', '¿Quién creó Steven Universe?', ['Rebecca Sugar', 'Pendleton Ward', 'Butch Hartman'], 0),
  Q(CAR, 'final', '¿En qué año se estrenó Bob Esponja?', ['1999', '1997', '2001'], 0),
  Q(CAR, 'final', '¿Quién creó Gravity Falls?', ['Alex Hirsch', 'Genndy Tartakovsky', 'Craig McCracken'], 0),

  /* ═══════ BONUS ═══════ */
  Q(CAR, 'bonus', '¿De qué color es Bob Esponja?', ['Rosa', 'Amarillo', 'Azul', 'Verde'], 1),
  Q(CAR, 'bonus', '¿Qué animal es Calamardo?', ['Un calamar gigante', 'Un cangrejo', 'Un pulpo', 'Una medusa'], 2),
  Q(CAR, 'bonus', '¿Cuántas Chicas Superpoderosas hay?', ['2', '3', '4', '5'], 1),
  Q(CAR, 'bonus', 'En Los Simpson, ¿cómo se llama la hermana de Bart que toca el saxofón?', ['Maggie', 'Marge', 'Lisa', 'Patty'], 2),
  Q(CAR, 'bonus', 'En Hora de Aventura, ¿qué es Finn?', ['Un robot', 'Un humano', 'Un perro', 'Un fantasma'], 1),
  Q(CAR, 'bonus', '¿Cuántos dedos tienen en cada mano los personajes de Los Simpson?', ['3', '4', '5', '6'], 1),
  Q(CAR, 'bonus', 'En Avatar: la leyenda de Aang, ¿qué animal es Appa?', ['Un bisonte volador', 'Un dragón', 'Un lémur', 'Un oso panda'], 0),
  Q(CAR, 'bonus', 'En Los Padrinos Mágicos, ¿de qué color es el cabello de Cosmo?', ['Verde', 'Rosa', 'Azul', 'Negro'], 0),
];
