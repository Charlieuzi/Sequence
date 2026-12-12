'use strict';

/**
 * ═══════════════════════════════════════════════
 *  GOLDEN TRIVIA SHOW — PAQUETE: MÚSICA
 * ═══════════════════════════════════════════════
 *  Artistas, instrumentos, géneros y compositores (sin letras de canciones).
 *  Se carga solo (archivo `trivia-questions-*.js`). Para quitarlo, borra el archivo.
 *  Formato: Q(categoria, nivel, pregunta, opciones, correcta)  ·  correcta = índice (desde 0).
 */

const Q = (categoria, nivel, pregunta, opciones, correcta) => ({ categoria, nivel, pregunta, opciones, correcta });
const MUS = 'Música';

module.exports = [
  /* ═══════ FÁCIL ═══════ */
  Q(MUS, 'facil', '¿Cuántas cuerdas tiene una guitarra estándar?', ['4', '5', '6', '8'], 2),
  Q(MUS, 'facil', '¿Cuántas notas musicales básicas hay? (do, re, mi…)', ['5', '6', '7', '8'], 2),
  Q(MUS, 'facil', '¿Qué instrumento de viento metal, con tres pistones, es famoso en el jazz?', ['Trompeta', 'Flauta', 'Oboe', 'Clarinete'], 0),
  Q(MUS, 'facil', '¿Qué cantante colombiana es famosa por «Hips Don\'t Lie» y «Waka Waka»?', ['Karol G', 'Shakira', 'Thalía', 'Paulina Rubio'], 1),
  Q(MUS, 'facil', '¿Qué banda británica estaba formada por John, Paul, George y Ringo?', ['Los Rolling Stones', 'Queen', 'Los Beatles', 'The Who'], 2),
  Q(MUS, 'facil', '¿Quién es conocido como el «Rey del Pop»?', ['Elvis Presley', 'Michael Jackson', 'Prince', 'Justin Bieber'], 1),
  Q(MUS, 'facil', '¿Qué cantante puertorriqueño lanzó «Tití me preguntó» y «Yonaguni»?', ['Daddy Yankee', 'Ozuna', 'Bad Bunny', 'Maluma'], 2),
  Q(MUS, 'facil', '¿Qué cantante mexicano es conocido como «El Sol de México»?', ['Luis Miguel', 'Vicente Fernández', 'Pedro Infante', 'Alejandro Fernández'], 0),
  Q(MUS, 'facil', '¿Qué cantante es conocida como la «Reina del Tex-Mex»?', ['Thalía', 'Jenni Rivera', 'Selena Quintanilla', 'Ana Gabriel'], 2),
  Q(MUS, 'facil', '¿Qué instrumento grave de cuerdas acompaña a los mariachis?', ['Guitarrón', 'Marimba', 'Acordeón', 'Arpa'], 0),
  Q(MUS, 'facil', '¿Qué cantante británica es famosa por «Hello» y «Someone Like You»?', ['Dua Lipa', 'Amy Winehouse', 'Adele', 'Ellie Goulding'], 2),
  Q(MUS, 'facil', '¿De qué país es el género K-pop?', ['Japón', 'China', 'Tailandia', 'Corea del Sur'], 3),
  Q(MUS, 'facil', '¿Qué cantante estadounidense es famosa por «Shake It Off» y «Anti-Hero»?', ['Taylor Swift', 'Katy Perry', 'Ariana Grande', 'Billie Eilish'], 0),
  Q(MUS, 'facil', '¿Qué instrumento de cuerdas se toca con un arco?', ['Guitarra', 'Violín', 'Arpa', 'Bajo eléctrico'], 1),
  Q(MUS, 'facil', '¿Qué grupo de K-pop canta «Dynamite» y «Butter»?', ['Blackpink', 'Stray Kids', 'BTS', 'Twice'], 2),
  Q(MUS, 'facil', '¿Qué banda británica canta «Bohemian Rhapsody»?', ['Queen', 'Pink Floyd', 'Led Zeppelin', 'Oasis'], 0),
  Q(MUS, 'facil', '¿Quién canta «Despacito» junto a Daddy Yankee?', ['J Balvin', 'Luis Fonsi', 'Nicky Jam', 'Wisin'], 1),
  Q(MUS, 'facil', '¿Qué grupo mexicano canta «Rayando el sol»?', ['Maná', 'Caifanes', 'Café Tacvba', 'Molotov'], 0),
  Q(MUS, 'facil', '¿Cuántas teclas tiene un piano estándar?', ['66', '76', '88', '100'], 2),
  Q(MUS, 'facil', '¿Qué cantante colombiano canta «Felices los 4»?', ['Maluma', 'Camilo', 'Sebastián Yatra', 'Carlos Vives'], 0),

  /* ═══════ MEDIO ═══════ */
  Q(MUS, 'medio', '¿Qué compositor sordo escribió la Novena Sinfonía?', ['Mozart', 'Beethoven', 'Bach', 'Chopin'], 1),
  Q(MUS, 'medio', '¿Quién compuso la ópera «La flauta mágica»?', ['Verdi', 'Vivaldi', 'Mozart', 'Wagner'], 2),
  Q(MUS, 'medio', '¿Quién canta «Gasolina»?', ['Don Omar', 'Daddy Yankee', 'Wisin y Yandel', 'Arcángel'], 1),
  Q(MUS, 'medio', '¿Qué cantante lideró la banda Soda Stereo?', ['Fito Páez', 'Charly García', 'Gustavo Cerati', 'Andrés Calamaro'], 2),
  Q(MUS, 'medio', '¿Qué cantautor mexicano es conocido como «El Divo de Juárez»?', ['Juan Gabriel', 'José José', 'Marco Antonio Solís', 'Armando Manzanero'], 0),
  Q(MUS, 'medio', '¿Quién compuso «Amor eterno», que hizo famosa Rocío Dúrcal?', ['Juan Gabriel', 'José Alfredo Jiménez', 'Armando Manzanero', 'Consuelo Velázquez'], 0),
  Q(MUS, 'medio', '¿De qué país es el grupo ABBA?', ['Noruega', 'Dinamarca', 'Suecia', 'Finlandia'], 2),
  Q(MUS, 'medio', '¿Cuál es el álbum más vendido de la historia?', ['The Dark Side of the Moon', 'Thriller', 'Back in Black', 'Rumours'], 1),
  Q(MUS, 'medio', '¿Qué instrumento toca el famoso músico Yo-Yo Ma?', ['Violín', 'Viola', 'Violonchelo', 'Contrabajo'], 2),
  Q(MUS, 'medio', '¿Qué género musical nació en Jamaica y se hizo famoso con Bob Marley?', ['Salsa', 'Reggae', 'Bossa nova', 'Ska punk'], 1),
  Q(MUS, 'medio', '¿Qué grupo norteño canta «La puerta negra»?', ['Los Tigres del Norte', 'Intocable', 'Los Tucanes de Tijuana', 'Ramón Ayala'], 0),
  Q(MUS, 'medio', '¿Qué banda irlandesa tiene como vocalista a Bono?', ['The Cranberries', 'U2', 'Coldplay', 'Snow Patrol'], 1),
  Q(MUS, 'medio', '¿Quién fue el carismático vocalista de la banda que canta «Bohemian Rhapsody»?', ['Freddie Mercury', 'Mick Jagger', 'David Bowie', 'Robert Plant'], 0),
  Q(MUS, 'medio', '¿Qué cantante es conocida como la «Reina del Pop»?', ['Madonna', 'Cher', 'Whitney Houston', 'Janet Jackson'], 0),
  Q(MUS, 'medio', '¿Qué artista lanzó el álbum «Un Verano Sin Ti»?', ['J Balvin', 'Rauw Alejandro', 'Feid', 'Bad Bunny'], 3),
  Q(MUS, 'medio', '¿Qué compositor escribió «Las cuatro estaciones»?', ['Vivaldi', 'Bach', 'Haydn', 'Handel'], 0),
  Q(MUS, 'medio', '¿Qué cantante colombiana lanzó «TQG» junto a Karol G?', ['Greeicy', 'Shakira', 'Maluma', 'Kali Uchis'], 1),
  Q(MUS, 'medio', '¿En qué festival del desierto de California se presentan artistas cada abril?', ['Lollapalooza', 'Coachella', 'Glastonbury', 'Tomorrowland'], 1),
  Q(MUS, 'medio', '¿Quién canta «Vivir mi vida»?', ['Marc Anthony', 'Romeo Santos', 'Victor Manuelle', 'Gilberto Santa Rosa'], 0),

  /* ═══════ FINAL (se usan 2 opciones) ═══════ */
  Q(MUS, 'final', '¿En qué año se separaron Los Beatles?', ['1970', '1966', '1975'], 0),
  Q(MUS, 'final', '¿Cuántas sinfonías compuso el autor de «Para Elisa»?', ['9', '7', '12'], 0),
  Q(MUS, 'final', '¿Cuál es el instrumento más grave de la familia de las cuerdas frotadas?', ['Contrabajo', 'Violonchelo', 'Viola'], 0),
  Q(MUS, 'final', '¿Quién ganó el Grammy al Álbum del Año en 2023 con «Harry\'s House»?', ['Harry Styles', 'Bad Bunny', 'Beyoncé'], 0),
  Q(MUS, 'final', '¿Quién compuso el ballet «El lago de los cisnes»?', ['Chaikovski', 'Mozart', 'Bach'], 0),

  /* ═══════ BONUS ═══════ */
  Q(MUS, 'bonus', '¿Cuántas cuerdas tiene un ukelele?', ['3', '4', '5', '6'], 1),
  Q(MUS, 'bonus', '¿Qué nota musical viene después de «re»?', ['Do', 'Fa', 'Mi', 'Sol'], 2),
  Q(MUS, 'bonus', '¿Qué banda canta «Viva la vida»?', ['Coldplay', 'Maroon 5', 'OneRepublic', 'Imagine Dragons'], 0),
  Q(MUS, 'bonus', '¿Quién canta «Blinding Lights»?', ['Post Malone', 'The Weeknd', 'Drake', 'Bruno Mars'], 1),
  Q(MUS, 'bonus', '¿Qué cantante lanzó el álbum visual «Lemonade» en 2016?', ['Rihanna', 'Lady Gaga', 'Beyoncé', 'Nicki Minaj'], 2),
  Q(MUS, 'bonus', '¿Qué banda mexicana de rock canta «La célula que explota»?', ['Caifanes', 'El Tri', 'Zoé', 'Jaguares'], 0),
  Q(MUS, 'bonus', '¿De qué país es el tango?', ['México', 'Argentina', 'Cuba', 'España'], 1),
  Q(MUS, 'bonus', '¿Qué estado de México se considera la cuna del mariachi?', ['Jalisco', 'Sonora', 'Yucatán', 'Oaxaca'], 0),
];
