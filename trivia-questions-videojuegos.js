'use strict';

/**
 * ═══════════════════════════════════════════════
 *  GOLDEN TRIVIA SHOW — PAQUETE: VIDEOJUEGOS
 * ═══════════════════════════════════════════════
 *  Se carga solo (archivo `trivia-questions-*.js`). Para quitarlo, borra el archivo.
 *  Formato: Q(categoria, nivel, pregunta, opciones, correcta)  ·  correcta = índice (desde 0).
 */

const Q = (categoria, nivel, pregunta, opciones, correcta) => ({ categoria, nivel, pregunta, opciones, correcta });
const VID = 'Videojuegos';

module.exports = [
  /* ═══════ FÁCIL ═══════ */
  Q(VID, 'facil', '¿Cómo se llama el hermano de Mario?', ['Luigi', 'Waluigi', 'Yoshi', 'Bowser'], 0),
  Q(VID, 'facil', '¿Qué erizo azul es la mascota de Sega?', ['Knuckles', 'Sonic', 'Tails', 'Shadow'], 1),
  Q(VID, 'facil', '¿Qué videojuego permite construir mundos con bloques cúbicos y fue creado por Markus «Notch» Persson?', ['Roblox', 'Terraria', 'Minecraft', 'Fortnite'], 2),
  Q(VID, 'facil', '¿Cómo se llama el protagonista de The Legend of Zelda que empuña la Espada Maestra?', ['Zelda', 'Ganon', 'Epona', 'Link'], 3),
  Q(VID, 'facil', '¿Qué videojuego de batalla real tiene un «Autobús de batalla»?', ['Fortnite', 'Free Fire', 'Apex Legends', 'PUBG'], 0),
  Q(VID, 'facil', '¿De qué color es Pac-Man?', ['Rojo', 'Amarillo', 'Azul', 'Verde'], 1),
  Q(VID, 'facil', '¿Qué compañía creó la consola PlayStation?', ['Microsoft', 'Nintendo', 'Sony', 'Sega'], 2),
  Q(VID, 'facil', '¿Qué compañía creó la consola Xbox?', ['Sony', 'Microsoft', 'Nintendo', 'Atari'], 1),
  Q(VID, 'facil', '¿Cómo se llama la consola híbrida de Nintendo lanzada en 2017?', ['Wii U', 'Nintendo 3DS', 'Nintendo Switch', 'GameCube'], 2),
  Q(VID, 'facil', '¿Qué videojuego de piezas que caen y encajan es uno de los más famosos de la historia?', ['Tetris', 'Pong', 'Snake', 'Arkanoid'], 0),
  Q(VID, 'facil', 'En Among Us, ¿cómo se llama el tripulante que sabotea a los demás?', ['Detective', 'Impostor', 'Robot', 'Alien'], 1),
  Q(VID, 'facil', '¿Cómo se llama la princesa que Mario suele rescatar?', ['Daisy', 'Rosalina', 'Peach', 'Zelda'], 2),
  Q(VID, 'facil', '¿Cómo se llama el villano tortuga de la saga Mario?', ['Bowser', 'Wario', 'King Boo', 'Donkey Kong'], 0),
  Q(VID, 'facil', '¿Cómo se llama el dinosaurio amigo de Mario que atrapa enemigos con su larga lengua?', ['Yoshi', 'Rex', 'Spyro', 'Bowser Jr.'], 0),
  Q(VID, 'facil', 'En el popular juego de batalla real del Autobús de batalla, ¿cómo se llama la moneda en Latinoamérica?', ['Rupias', 'Monedas Oro', 'Pavos', 'Gemas'], 2),
  Q(VID, 'facil', 'En Animal Crossing, ¿cómo se llama el mapache que te presta dinero?', ['Tom Nook', 'Isabelle', 'Canela', 'Rodolfo'], 0),
  Q(VID, 'facil', '¿Cómo se llama la consola portátil de Nintendo de dos pantallas lanzada en 2004?', ['Game Boy Advance', 'Nintendo DS', 'PSP', 'Nintendo Switch Lite'], 1),
  Q(VID, 'facil', '¿Cuál era el nombre de la saga de fútbol de EA Sports que cambió a EA Sports FC en 2023?', ['PES', 'Madden', 'FIFA', 'NBA Live'], 2),
  Q(VID, 'facil', 'En Mario Kart, ¿de qué color es el caparazón básico que se lanza al frente?', ['Verde', 'Rojo', 'Azul', 'Morado'], 0),

  /* ═══════ MEDIO ═══════ */
  Q(VID, 'medio', '¿Quién es el villano principal de la saga The Legend of Zelda?', ['Ganon', 'Bowser', 'Dr. Eggman', 'Vaati'], 0),
  Q(VID, 'medio', '¿Cómo se llama el protagonista de la saga Halo?', ['Doom Guy', 'Jefe Maestro', 'Marcus Fenix', 'Gordon Freeman'], 1),
  Q(VID, 'medio', '¿Cómo se llama la inteligencia artificial azul que acompaña al Jefe Maestro en Halo?', ['Cortana', 'Alexa', 'GLaDOS', 'Siri'], 0),
  Q(VID, 'medio', '¿En qué ciudad ficticia transcurre GTA V?', ['Vice City', 'Liberty City', 'Los Santos', 'San Fierro'], 2),
  Q(VID, 'medio', '¿Qué saga de Capcom tiene a Ryu y Ken como peleadores?', ['Street Fighter', 'Mortal Kombat', 'Tekken', 'Soulcalibur'], 0),
  Q(VID, 'medio', '¿Cómo se llama el protagonista de la saga Uncharted?', ['Nathan Drake', 'Ezio Auditore', 'Joel Miller', 'Lara Croft'], 0),
  Q(VID, 'medio', 'En Pokémon Rojo y Azul, ¿cuántos Pokémon iniciales puedes elegir?', ['2', '3', '4', '5'], 1),
  Q(VID, 'medio', '¿Qué personaje de Nintendo es una bola rosa que absorbe los poderes de sus enemigos?', ['Kirby', 'Jigglypuff', 'Pac-Man', 'Pikmin'], 0),
  Q(VID, 'medio', '¿Cómo se llama el protagonista de The Last of Us?', ['Nathan', 'Joel', 'Ethan', 'Kratos'], 1),
  Q(VID, 'medio', '¿Cómo se llama el guerrero espartano protagonista de God of War?', ['Kratos', 'Leonidas', 'Aquiles', 'Atreus'], 0),
  Q(VID, 'medio', '¿Cómo se llama el brujo protagonista de la saga The Witcher?', ['Geralt de Rivia', 'Dandelion', 'Aragorn', 'Yennefer'], 0),
  Q(VID, 'medio', '¿Cómo se llama el protagonista de Half-Life?', ['Gordon Freeman', 'Alyx Vance', 'Master Chief', 'Adrian Shephard'], 0),
  Q(VID, 'medio', '¿En qué juego de Riot Games eliges campeones como Ahri y Yasuo?', ['Dota 2', 'League of Legends', 'Overwatch', 'Smite'], 1),
  Q(VID, 'medio', 'En la saga de Sega del erizo azul, ¿cómo se llama su amigo zorro de dos colas?', ['Knuckles', 'Tails', 'Amy', 'Cream'], 1),
  Q(VID, 'medio', 'En la saga de Sega del erizo azul, ¿cómo se llama el villano científico?', ['Dr. Eggman', 'Dr. Wily', 'Dr. Mario', 'Dr. Neo Cortex'], 0),
  Q(VID, 'medio', '¿Cómo se llama el remate final espectacular en Mortal Kombat?', ['Combo', 'Fatality', 'Special', 'Knockout'], 1),
  Q(VID, 'medio', '¿Qué empresa desarrolló Pokémon GO?', ['Niantic', 'Nintendo', 'Game Freak', 'Ubisoft'], 0),
  Q(VID, 'medio', '¿Cómo se llama la heroína arqueóloga de la saga Tomb Raider?', ['Samus Aran', 'Lara Croft', 'Chun-Li', 'Ellie'], 1),
  Q(VID, 'medio', 'En Super Mario Bros., ¿qué objeto hace que Mario crezca?', ['Super Hongo', 'Flor de fuego', 'Estrella', 'Moneda'], 0),

  /* ═══════ FINAL (se usan 2 opciones) ═══════ */
  Q(VID, 'final', '¿Quién es el creador de Mario y Zelda?', ['Shigeru Miyamoto', 'Hideo Kojima', 'Satoru Iwata'], 0),
  Q(VID, 'final', '¿En qué año salió la primera PlayStation en Japón?', ['1994', '1991', '1997'], 0),
  Q(VID, 'final', '¿En qué año salieron los primeros juegos de Pokémon en Japón?', ['1996', '1994', '1999'], 0),
  Q(VID, 'final', '¿Quién creó en 1984, en la Unión Soviética, el famoso juego de piezas que caen?', ['Alekséi Pázhitnov', 'Shigeru Miyamoto', 'Nolan Bushnell'], 0),
  Q(VID, 'final', '¿En qué consola salió el primer Mario Kart?', ['Super Nintendo', 'Nintendo 64', 'NES'], 0),

  /* ═══════ BONUS ═══════ */
  Q(VID, 'bonus', '¿Cuántos fantasmas persiguen a Pac-Man en el juego original?', ['2', '3', '4', '6'], 2),
  Q(VID, 'bonus', '¿Qué animal es Donkey Kong?', ['Un mono pequeño', 'Un gorila', 'Un orangután', 'Un chimpancé'], 1),
  Q(VID, 'bonus', '¿Cuántos jugadores tiene el clásico Pong?', ['1', '2', '3', '4'], 1),
  Q(VID, 'bonus', '¿Qué recoge el erizo azul de Sega para protegerse de los golpes?', ['Estrellas', 'Anillos', 'Monedas', 'Hongos'], 1),
  Q(VID, 'bonus', 'En el juego de bloques de Mojang, ¿qué criatura silenciosa explota al acercarse al jugador?', ['Zombi', 'Creeper', 'Enderman', 'Esqueleto'], 1),
  Q(VID, 'bonus', '¿De qué color es la gorra del hermano de Mario?', ['Verde', 'Rojo', 'Amarillo', 'Morado'], 0),
  Q(VID, 'bonus', '¿Cómo se llama el enemigo con forma de hongo marrón más común de Super Mario Bros.?', ['Goomba', 'Koopa', 'Boo', 'Toad'], 0),
  Q(VID, 'bonus', '¿Qué consola de Nintendo se controla moviendo el mando en el aire?', ['Wii', 'GameCube', 'Game Boy', 'Nintendo 64'], 0),
];
