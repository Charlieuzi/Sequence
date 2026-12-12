'use strict';

/**
 * ═══════════════════════════════════════════════
 *  GOLDEN TRIVIA SHOW — PAQUETE: SERIES
 * ═══════════════════════════════════════════════
 *  Series de TV y streaming, internacionales y mexicanas.
 *  Se carga solo (archivo `trivia-questions-*.js`). Para quitarlo, borra el archivo.
 *  Formato: Q(categoria, nivel, pregunta, opciones, correcta)  ·  correcta = índice (desde 0).
 */

const Q = (categoria, nivel, pregunta, opciones, correcta) => ({ categoria, nivel, pregunta, opciones, correcta });
const SER = 'Series';

module.exports = [
  /* ═══════ FÁCIL ═══════ */
  Q(SER, 'facil', 'En Friends, ¿cuántos amigos forman el grupo principal?', ['4', '5', '6', '7'], 2),
  Q(SER, 'facil', '¿Qué serie de Netflix tiene un «Mundo del Revés» y un grupo de niños en el pueblo de Hawkins?', ['Dark', 'Stranger Things', 'Merlina', 'Locke & Key'], 1),
  Q(SER, 'facil', '¿Qué serie española de ladrones usa máscaras de Salvador Dalí?', ['Élite', 'Narcos', 'La casa de papel', 'Vis a vis'], 2),
  Q(SER, 'facil', '¿Qué serie coreana de Netflix trata de juegos infantiles mortales por un gran premio?', ['Alice in Borderland', 'El juego del calamar', 'Sweet Home', 'Parásitos'], 1),
  Q(SER, 'facil', '¿Cómo se llama el profesor de química que se convierte en narcotraficante en Breaking Bad?', ['Walter White', 'Jesse Pinkman', 'Saul Goodman', 'Gus Fring'], 0),
  Q(SER, 'facil', '¿Qué serie trata de dragones y de la lucha por el Trono de Hierro?', ['Vikingos', 'The Witcher', 'Juego de Tronos', 'Merlín'], 2),
  Q(SER, 'facil', 'En The Mandalorian, ¿cómo se llama el bebé de la misma especie que Yoda?', ['Grogu', 'Ewok', 'Jawa', 'Chewie'], 0),
  Q(SER, 'facil', '¿Qué serie de Netflix de 2022 tiene como protagonista a la hija de los Addams?', ['Merlina', 'Hechiceras', 'Riverdale', 'Sabrina'], 0),
  Q(SER, 'facil', 'En The Big Bang Theory, ¿qué físico teórico insiste en que nadie se siente en «su lugar» del sillón?', ['Leonard', 'Howard', 'Raj', 'Sheldon'], 3),
  Q(SER, 'facil', 'En Friends, ¿cómo se llama la cafetería donde se reúnen?', ['Central Perk', 'Monk\'s Café', 'Cheers', 'Starbucks'], 0),
  Q(SER, 'facil', 'En The Office (versión de EE. UU.), ¿cómo se llama el jefe de la oficina?', ['Dwight Schrute', 'Jim Halpert', 'Michael Scott', 'Stanley Hudson'], 2),
  Q(SER, 'facil', 'En La casa de papel, ¿cómo le dicen al líder del atraco?', ['El Doctor', 'El Profesor', 'El Maestro', 'El Jefe'], 1),
  Q(SER, 'facil', '¿En qué serie mexicana vive un niño en una vecindad y se esconde en un barril?', ['El Chavo del 8', 'El Chapulín Colorado', 'Los Simuladores', 'Una familia de diez'], 0),
  Q(SER, 'facil', 'En Stranger Things, ¿qué comida le encanta a la niña con poderes?', ['Pizza', 'Waffles', 'Hot dogs', 'Donas'], 1),
  Q(SER, 'facil', '¿Qué grupo musical surgió de la telenovela mexicana «Rebelde»?', ['CD9', 'RBD', 'Camila', 'Kudai'], 1),
  Q(SER, 'facil', '¿Qué serie trata de sobrevivir a una invasión de zombis y tiene a un sheriff llamado Rick?', ['The Walking Dead', 'The Last of Us', 'Z Nation', 'Santa Clarita Diet'], 0),
  Q(SER, 'facil', '¿Cómo se llama la protagonista de la telenovela colombiana «Yo soy Betty, la fea»?', ['Beatriz Pinzón', 'Marcela Valencia', 'Patricia Fernández', 'Sofía Pinzón'], 0),
  Q(SER, 'facil', '¿Cuál de estas series de Marvel para Disney+ tiene a Wanda y a Visión?', ['Loki', 'WandaVision', 'Hawkeye', 'Moon Knight'], 1),
  Q(SER, 'facil', '¿Qué serie de Netflix cuenta la historia de Pablo Escobar y el narcotráfico en Colombia?', ['Narcos', 'Ozark', 'Griselda', 'Mindhunter'], 0),
  Q(SER, 'facil', '¿Qué serie de HBO de 2022 es la precuela de Juego de Tronos sobre los Targaryen?', ['La casa del dragón', 'Los anillos de poder', 'Vikingos', 'Rome'], 0),

  /* ═══════ MEDIO ═══════ */
  Q(SER, 'medio', 'En Breaking Bad, ¿qué alias usa Walter White?', ['Scarface', 'Heisenberg', 'El Químico', 'Mr. Chips'], 1),
  Q(SER, 'medio', 'En Breaking Bad, ¿cómo se llama el socio joven de Walter?', ['Hank', 'Jesse Pinkman', 'Todd', 'Skyler'], 1),
  Q(SER, 'medio', 'En Juego de Tronos, ¿quién es la «Madre de Dragones»?', ['Cersei', 'Sansa', 'Arya', 'Daenerys'], 3),
  Q(SER, 'medio', 'En Friends, ¿cómo se llama el monito mascota de Ross?', ['Marcel', 'George', 'Abu', 'Curioso'], 0),
  Q(SER, 'medio', 'En Friends, ¿qué personaje es famoso por decir «How you doin\'?»', ['Joey', 'Chandler', 'Ross', 'Gunther'], 0),
  Q(SER, 'medio', 'En Stranger Things, ¿cómo se llama el monstruo de la primera temporada?', ['Mind Flayer', 'Demogorgon', 'Vecna', 'Shadow Beast'], 1),
  Q(SER, 'medio', 'En El juego del calamar, ¿cuál es el primer juego que juegan los participantes?', ['Luz roja, luz verde', 'Las canicas', 'El tira y afloja', 'La cuerda'], 0),
  Q(SER, 'medio', 'En El juego del calamar, ¿qué número tiene el protagonista Seong Gi-hun?', ['001', '218', '456', '067'], 2),
  Q(SER, 'medio', 'En La casa de papel, ¿cómo se apoda el hermano mayor del Profesor?', ['Tokio', 'Berlín', 'Denver', 'Moscú'], 1),
  Q(SER, 'medio', 'En The Mandalorian, ¿cómo se llama el protagonista, el cazarrecompensas con casco?', ['Din Djarin', 'Boba Fett', 'Cobb Vanth', 'Bo-Katan'], 0),
  Q(SER, 'medio', '¿Qué actriz interpreta a la protagonista de la serie de Netflix ambientada en la Academia Nevermore?', ['Jenna Ortega', 'Millie Bobby Brown', 'Emma Myers', 'Sadie Sink'], 0),
  Q(SER, 'medio', 'En The Walking Dead, ¿cómo se apellida el sheriff Rick?', ['Grimes', 'Dixon', 'Greene', 'Rhee'], 0),
  Q(SER, 'medio', 'En El Chavo del 8, ¿quién es el dueño de la vecindad?', ['Señor Barriga', 'Don Ramón', 'Profesor Jirafales', 'Doña Florinda'], 0),
  Q(SER, 'medio', 'En El Chavo del 8, ¿cómo se llama el niño engreído que viste traje de marinero?', ['Quico', 'Ñoño', 'Godínez', 'Pópis'], 0),
  Q(SER, 'medio', '¿De qué país es la serie «Dark»?', ['Alemania', 'España', 'Francia', 'Suecia'], 0),
  Q(SER, 'medio', 'En la serie española «Élite», ¿cómo se llama el colegio de los protagonistas?', ['Las Encinas', 'Elite Way', 'Hogwarts', 'San Judas'], 0),
  Q(SER, 'medio', 'En la serie de Netflix sobre el Cártel de Medellín, ¿qué actor da vida a Pablo Escobar en las primeras temporadas?', ['Pedro Pascal', 'Wagner Moura', 'Diego Luna', 'Boyd Holbrook'], 1),
  Q(SER, 'medio', 'En Breaking Bad, ¿cómo se llama el abogado con su propia serie, Better Call Saul?', ['Saul Goodman', 'Kim Wexler', 'Mike Ehrmantraut', 'Hector Salamanca'], 0),
  Q(SER, 'medio', 'En The Last of Us, ¿qué hongo causa la infección que transforma a las personas?', ['Cordyceps', 'Penicillium', 'Candida', 'Aspergillus'], 0),
  Q(SER, 'medio', 'En «Yo soy Betty, la fea», ¿cómo se llama la empresa de modas donde trabaja Betty?', ['Ecomoda', 'Modaplus', 'Fashion House', 'Vogue Latina'], 0),
  Q(SER, 'medio', '¿Qué actriz mexicana protagoniza «La reina del sur»?', ['Kate del Castillo', 'Salma Hayek', 'Eiza González', 'Bárbara Mori'], 0),

  /* ═══════ FINAL (se usan 2 opciones) ═══════ */
  Q(SER, 'final', '¿Quién creó El Chavo del 8?', ['Roberto Gómez Bolaños', 'Carlos Villagrán', 'Ramón Valdés'], 0),
  Q(SER, 'final', '¿Cuántas temporadas tiene Friends?', ['10', '8', '12'], 0),
  Q(SER, 'final', '¿Cuántas temporadas tuvo Breaking Bad?', ['5', '4', '6'], 0),
  Q(SER, 'final', '¿En qué año terminó Juego de Tronos?', ['2019', '2017', '2021'], 0),
  Q(SER, 'final', '¿Qué actor interpreta a Walter White en Breaking Bad?', ['Bryan Cranston', 'Aaron Paul', 'Bob Odenkirk'], 0),
  Q(SER, 'final', '¿En qué año se estrenó Stranger Things?', ['2016', '2014', '2018'], 0),

  /* ═══════ BONUS ═══════ */
  Q(SER, 'bonus', '¿Cómo se llama la niña con poderes psíquicos de Stranger Things?', ['Max', 'Once', 'Nancy', 'Robin'], 1),
  Q(SER, 'bonus', 'En El Chavo del 8, ¿quién grita «¡Chusma, chusma!»?', ['La Chilindrina', 'Doña Florinda', 'Doña Clotilde', 'Popis'], 1),
  Q(SER, 'bonus', 'En El juego del calamar, ¿de qué color son los uniformes de los jugadores?', ['Rojo', 'Azul', 'Verde', 'Negro'], 2),
  Q(SER, 'bonus', '¿Qué palabra usa un físico de la tele para anunciar que acaba de hacer una broma?', ['Eureka', 'Bazinga', 'Voilà', 'Gotcha'], 1),
  Q(SER, 'bonus', 'En la serie de la Academia Nevermore, ¿qué es «Cosa»?', ['Un gato', 'Una araña', 'Una mano', 'Un fantasma'], 2),
  Q(SER, 'bonus', '¿De qué color son los trajes de los ladrones de La casa de papel?', ['Rojo', 'Negro', 'Gris', 'Blanco'], 0),
  Q(SER, 'bonus', 'En The Office (versión de EE. UU.), ¿en qué ciudad de Pensilvania está la oficina?', ['Pittsburgh', 'Scranton', 'Filadelfia', 'Harrisburg'], 1),
  Q(SER, 'bonus', '¿En qué país se desarrolla La casa de papel?', ['México', 'Argentina', 'España', 'Portugal'], 2),
];
