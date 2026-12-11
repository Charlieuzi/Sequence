'use strict';

/**
 * ═══════════════════════════════════════════════════════════════════
 *  GOLDEN TRIVIA SHOW — PAQUETE: DISNEY, PIXAR Y DREAMWORKS
 * ═══════════════════════════════════════════════════════════════════
 *  El servidor carga automáticamente todo archivo que se llame
 *  `trivia-questions-*.js` (como este) y lo suma al banco de
 *  `trivia-questions.js`. Para quitar este paquete, borra el archivo.
 *
 *  Formato:  Q(categoria, nivel, pregunta, opciones, correcta)
 *    • nivel 'facil'  → 4 opciones   • nivel 'medio' → 4 opciones (se usan 3)
 *    • nivel 'final'  → 3 opciones (se usan 2)   • nivel 'bonus' → 4 opciones
 *    • correcta = índice de la opción correcta, empezando en 0.
 *  El servidor baraja las opciones en cada partida.
 *
 *  Categorías: Disney Clásicos · Disney Años 90 · Disney Moderno · Pixar ·
 *              DreamWorks · Shrek · (bonus: Disney y DreamWorks)
 */

const Q = (categoria, nivel, pregunta, opciones, correcta) => ({ categoria, nivel, pregunta, opciones, correcta });

const CLA = 'Disney Clásicos';
const N90 = 'Disney Años 90';
const MOD = 'Disney Moderno';
const PIX = 'Pixar';
const DWK = 'DreamWorks';
const SHR = 'Shrek';
const MIX = 'Disney y DreamWorks';

module.exports = [
  /* ═════════════════════ DISNEY CLÁSICOS (1937-1988) ═════════════════════ */
  // — Fácil
  Q(CLA, 'facil', '¿Cuál fue la primera película animada de largometraje de Walt Disney, estrenada en 1937?', ['Pinocho', 'Dumbo', 'Blancanieves y los siete enanos', 'Bambi'], 2),
  Q(CLA, 'facil', '¿Qué personaje hace de conciencia de Pinocho y lo acompaña en sus aventuras?', ['Fígaro', 'Pepe Grillo', 'Cleo', 'Gepetto'], 1),
  Q(CLA, 'facil', '¿Qué parte del cuerpo le permite volar a Dumbo?', ['La cola', 'La trompa', 'Las orejas', 'Las patas'], 2),
  Q(CLA, 'facil', '¿En qué se transforma la calabaza de Cenicienta gracias al Hada Madrina?', ['En un caballo', 'En un palacio', 'En un vestido', 'En una carroza'], 3),
  Q(CLA, 'facil', '¿Cómo se llama la princesa de La Bella Durmiente?', ['Aurora', 'Ariel', 'Jasmín', 'Tiana'], 0),
  Q(CLA, 'facil', '¿Qué tipo de animal es Bambi?', ['Un conejo', 'Un cervatillo', 'Un zorro', 'Una ardilla'], 1),
  Q(CLA, 'facil', '¿Cómo se llama el hada que acompaña a Peter Pan?', ['Flora', 'Primavera', 'Campanita', 'Fauna'], 2),
  Q(CLA, 'facil', '¿Quién es el pirata con un garfio en lugar de mano en Peter Pan?', ['Capitán Nemo', 'Barbanegra', 'Capitán Garfio', 'Long John Silver'], 2),
  Q(CLA, 'facil', '¿Qué comida comparten los protagonistas en la escena más famosa de La dama y el vagabundo?', ['Pizza', 'Sopa', 'Tacos', 'Espagueti'], 3),
  Q(CLA, 'facil', '¿Cómo se llama la villana de 101 Dálmatas que quiere un abrigo con la piel de los cachorros?', ['Úrsula', 'Cruella de Vil', 'Maléfica', 'La Reina Malvada'], 1),
  Q(CLA, 'facil', 'En El libro de la selva, ¿qué animal es Baloo?', ['Una pantera', 'Un tigre', 'Un oso', 'Una serpiente'], 2),
  Q(CLA, 'facil', '¿En qué ciudad viven Duquesa y sus gatitos en Los Aristogatos?', ['Roma', 'París', 'Londres', 'Madrid'], 1),
  Q(CLA, 'facil', '¿Qué personaje es un osito amante de la miel que vive en el Bosque de los Cien Acres?', ['Baloo', 'Winnie Pooh', 'Paddington', 'Yogui'], 1),
  // — Medio
  Q(CLA, 'medio', 'En Bambi, ¿qué animal es Tambor, su mejor amigo?', ['Un conejo', 'Una mofeta', 'Un búho', 'Una ardilla'], 0),
  Q(CLA, 'medio', '¿Qué película de Disney de 1940 muestra a Mickey Mouse como aprendiz de hechicero, acompañado de música clásica?', ['Pinocho', 'Dumbo', 'Fantasía', 'Bambi'], 2),
  Q(CLA, 'medio', '¿Cómo se llama el gato malvado de la madrastra en La Cenicienta?', ['Fígaro', 'Lucifer', 'Tom', 'Félix'], 1),
  Q(CLA, 'medio', 'En Alicia en el país de las maravillas, ¿qué personaje desaparece dejando solo su sonrisa?', ['El Sombrerero Loco', 'El Gato de Cheshire', 'La Liebre de Marzo', 'El Conejo Blanco'], 1),
  Q(CLA, 'medio', '¿Qué dos colores se disputan las hadas para el vestido de Aurora en La Bella Durmiente?', ['Rojo y verde', 'Amarillo y morado', 'Rosa y azul', 'Blanco y dorado'], 2),
  Q(CLA, 'medio', '¿De qué raza es la perrita protagonista de La dama y el vagabundo?', ['Labrador', 'Cocker spaniel', 'Dálmata', 'Bulldog'], 1),
  Q(CLA, 'medio', 'En El libro de la selva, ¿qué animal es Kaa?', ['Un tigre', 'Un mono', 'Una pantera', 'Una serpiente pitón'], 3),
  Q(CLA, 'medio', '¿Qué animal es Robin Hood en la película de Disney de 1973?', ['Un lobo', 'Un zorro', 'Un gato', 'Un conejo'], 1),
  Q(CLA, 'medio', '¿En qué año se estrenó Blancanieves y los siete enanos?', ['1928', '1945', '1937', '1950'], 2),
  // — Final
  Q(CLA, 'final', '¿Cuál de estas películas de Disney se estrenó primero?', ['Fantasía', 'Pinocho', 'Dumbo'], 1),
  Q(CLA, 'final', '¿Cómo se llaman los dos gatos siameses de La dama y el vagabundo?', ['Chip y Dale', 'Si y Am', 'Tic y Tac'], 1),
  Q(CLA, 'final', '¿En qué película de Disney aparece Chernabog, el gran demonio que convoca espíritus en una montaña?', ['Pinocho', 'Fantasía', 'Bambi'], 1),
  Q(CLA, 'final', '¿Cuál fue la última película animada de Disney supervisada personalmente por Walt Disney antes de su muerte en 1966?', ['Los Aristogatos', 'El libro de la selva', 'La espada en la piedra'], 1),

  /* ═════════════════════ DISNEY AÑOS 90 (1989-1999) ═════════════════════ */
  // — Fácil
  Q(N90, 'facil', '¿Cómo se llama la sirena protagonista de la película de Disney de 1989?', ['Ariel', 'Aurora', 'Bella', 'Jasmín'], 0),
  Q(N90, 'facil', 'En La Sirenita, ¿qué animal es Sebastián?', ['Un pulpo', 'Un cangrejo', 'Una tortuga', 'Un pez globo'], 1),
  Q(N90, 'facil', '¿Cómo se llama la bruja del mar que le quita la voz a Ariel?', ['Maléfica', 'Cruella', 'Yzma', 'Úrsula'], 3),
  Q(N90, 'facil', 'En La Bella y la Bestia, ¿cómo se llama el cazador vanidoso que quiere casarse con Bella?', ['Jafar', 'Gastón', 'Scar', 'Frollo'], 1),
  Q(N90, 'facil', 'En La Bella y la Bestia, ¿qué objeto es Lumiere?', ['Un reloj', 'Una tetera', 'Un candelabro', 'Un plumero'], 2),
  Q(N90, 'facil', 'En Aladdín, ¿cuántos deseos concede el Genio a su amo?', ['1', '2', '3', '4'], 2),
  Q(N90, 'facil', '¿Qué animal es Abu, el inseparable amigo de Aladdín?', ['Un tigre', 'Un loro', 'Un mono', 'Un camello'], 2),
  Q(N90, 'facil', 'En El Rey León, ¿cómo se llama el hijo de Mufasa?', ['Simba', 'Scar', 'Nala', 'Kovu'], 0),
  Q(N90, 'facil', 'En El Rey León, ¿quién es el malvado tío de Simba?', ['Jafar', 'Hades', 'Scar', 'Gastón'], 2),
  Q(N90, 'facil', '¿Qué significa «Hakuna Matata»?', ['Hasta pronto', 'Sin preocupaciones', 'Buenos días', 'Somos familia'], 1),
  Q(N90, 'facil', 'En Mulán, ¿qué pequeño dragón acompaña a la protagonista?', ['Pegaso', 'Abu', 'Cri-Kee', 'Mushu'], 3),
  Q(N90, 'facil', 'En Pocahontas, ¿qué animal es Meeko?', ['Un mapache', 'Un zorro', 'Una ardilla', 'Un colibrí'], 0),
  Q(N90, 'facil', 'En Hércules, ¿quién es el dios del inframundo y villano de la historia?', ['Zeus', 'Apolo', 'Hades', 'Poseidón'], 2),
  Q(N90, 'facil', 'En El jorobado de Notre Dame, ¿cómo se llama el campanero protagonista?', ['Frollo', 'Quasimodo', 'Febo', 'Esmeralda'], 1),
  Q(N90, 'facil', 'En Tarzán, ¿qué animales crían al protagonista?', ['Leones', 'Elefantes', 'Gorilas', 'Leopardos'], 2),
  // — Medio
  Q(N90, 'medio', 'En La Bella y la Bestia, ¿cómo se llama el reloj que hace de mayordomo del castillo?', ['Tic Tac', 'Din Don', 'Big Ben', 'Cronos'], 1),
  Q(N90, 'medio', '¿Qué película de Disney fue la primera animada nominada al Óscar a Mejor Película?', ['La Sirenita', 'El Rey León', 'Aladdín', 'La Bella y la Bestia'], 3),
  Q(N90, 'medio', '¿Qué obra de Shakespeare inspiró la historia de El Rey León?', ['Macbeth', 'Romeo y Julieta', 'Hamlet', 'Otelo'], 2),
  Q(N90, 'medio', 'En El Rey León, ¿qué animal es Pumba?', ['Una hiena', 'Un mandril', 'Una suricata', 'Un facóquero (jabalí verrugoso)'], 3),
  Q(N90, 'medio', 'En El Rey León, ¿qué sabio mandril presenta a Simba ante todo el reino?', ['Zazu', 'Timón', 'Rafiki', 'Mufasa'], 2),
  Q(N90, 'medio', 'En Aladdín, ¿cómo se llama el loro del malvado Jafar?', ['Abu', 'Rajá', 'Yago', 'Pegaso'], 2),
  Q(N90, 'medio', '¿Cómo se llama el tigre mascota de la princesa Jasmín?', ['Shere Khan', 'Rajá', 'Tigger', 'Simba'], 1),
  Q(N90, 'medio', '¿Qué actor puso la voz original del Genio en Aladdín?', ['Eddie Murphy', 'Jim Carrey', 'Robin Williams', 'Mike Myers'], 2),
  Q(N90, 'medio', 'En Hércules, ¿qué es Pegaso, el compañero del héroe?', ['Un grifo', 'Un centauro', 'Una quimera', 'Un caballo alado'], 3),
  Q(N90, 'medio', 'En Mulán, ¿qué ejército invade China?', ['Los vikingos', 'Los mongoles', 'Los hunos', 'Los samuráis'], 2),
  Q(N90, 'medio', '¿Qué cantante compuso e interpretó las canciones de Tarzán?', ['Elton John', 'Phil Collins', 'Sting', 'Peter Gabriel'], 1),
  Q(N90, 'medio', '¿Qué escritor francés escribió la novela en la que se basa El jorobado de Notre Dame?', ['Julio Verne', 'Alejandro Dumas', 'Víctor Hugo', 'Charles Perrault'], 2),
  // — Final
  Q(N90, 'final', '¿En qué año se estrenó El Rey León?', ['1992', '1994', '1996'], 1),
  Q(N90, 'final', '¿Cuál de estas cosas NO puede hacer el Genio de Aladdín, según sus propias reglas?', ['Crear un palacio', 'Hacer que alguien se enamore', 'Convertir a su amo en príncipe'], 1),
  Q(N90, 'final', '¿Quién compuso la música de La Sirenita, La Bella y la Bestia y Aladdín?', ['Hans Zimmer', 'Randy Newman', 'Alan Menken'], 2),
  Q(N90, 'final', '¿Qué película de Disney ganó el Óscar a Mejor Canción Original por «Colores en el viento»?', ['Mulán', 'Pocahontas', 'Hércules'], 1),

  /* ═════════════════════ DISNEY MODERNO (2000 en adelante) ═════════════════════ */
  // — Fácil
  Q(MOD, 'facil', '¿Cómo se llama el reino de Elsa y Anna en Frozen?', ['Agrabah', 'Arendelle', 'Corona', 'Atlántida'], 1),
  Q(MOD, 'facil', 'En Frozen, ¿qué es Olaf?', ['Un reno', 'Un troll', 'Un muñeco de nieve', 'Un pingüino'], 2),
  Q(MOD, 'facil', 'En Frozen, ¿qué animal es Sven, el compañero de Kristoff?', ['Un caballo', 'Un reno', 'Un alce', 'Un perro'], 1),
  Q(MOD, 'facil', 'En Moana, ¿cómo se llama el semidiós tatuado que ayuda a la protagonista?', ['Tamatoa', 'Heihei', 'Maui', 'Te Fiti'], 2),
  Q(MOD, 'facil', 'En Moana, ¿qué animal despistado acompaña a la protagonista en su barco?', ['Un cerdo', 'Un gallo', 'Un loro', 'Una tortuga'], 1),
  Q(MOD, 'facil', 'En Enredados, ¿con qué objeto de cocina pelea Rapunzel?', ['Un rodillo', 'Una sartén', 'Una cuchara', 'Una olla'], 1),
  Q(MOD, 'facil', 'En Enredados, ¿cómo se llama el camaleón mascota de Rapunzel?', ['Pascal', 'Maximus', 'Flynn', 'Sebastián'], 0),
  Q(MOD, 'facil', 'En Zootopia, ¿qué animal es la policía Judy Hopps?', ['Un zorro', 'Una ardilla', 'Un ciervo', 'Un conejo'], 3),
  Q(MOD, 'facil', 'En Zootopia, ¿qué animal es Nick Wilde, el astuto timador?', ['Un zorro', 'Un lobo', 'Un mapache', 'Un gato'], 0),
  Q(MOD, 'facil', 'En Grandes héroes, ¿cómo se llama el robot inflable y cariñoso?', ['Wall-E', 'Baymax', 'Hiro', 'Bumblebee'], 1),
  Q(MOD, 'facil', 'En Lilo y Stitch, ¿qué es realmente Stitch?', ['Un perro', 'Un koala', 'Un extraterrestre', 'Un mapache'], 2),
  Q(MOD, 'facil', '¿En qué país de Latinoamérica está ambientada Encanto?', ['México', 'Perú', 'Argentina', 'Colombia'], 3),
  Q(MOD, 'facil', 'En Encanto, ¿cómo se llama la protagonista, la única de la familia sin don mágico?', ['Isabela', 'Mirabel', 'Luisa', 'Dolores'], 1),
  Q(MOD, 'facil', 'En Encanto, ¿de qué tío habla la canción más famosa de la película?', ['Camilo', 'Agustín', 'Bruno', 'Mariano'], 2),
  Q(MOD, 'facil', 'En La princesa y el sapo, ¿en qué ciudad vive Tiana?', ['Nueva York', 'Nueva Orleans', 'Chicago', 'Miami'], 1),
  // — Medio
  Q(MOD, 'medio', '¿Qué escritor danés escribió el cuento que inspiró libremente Frozen?', ['Hans Christian Andersen', 'Hermanos Grimm', 'Charles Perrault', 'Lewis Carroll'], 0),
  Q(MOD, 'medio', 'En Enredados, ¿cuál es el verdadero nombre de Flynn Rider?', ['Eugene Fitzherbert', 'Edmund Fitzgerald', 'Evan Fitzpatrick', 'Edgar Fitzroy'], 0),
  Q(MOD, 'medio', 'En Enredados, ¿cómo se llama el caballo de la guardia que persigue a Flynn?', ['Pegaso', 'Khan', 'Maximus', 'Angus'], 2),
  Q(MOD, 'medio', 'En Moana, ¿cómo se llama el gigantesco cangrejo presumido que adora lo brillante?', ['Sebastián', 'Tamatoa', 'Kakamora', 'Te Kā'], 1),
  Q(MOD, 'medio', 'En Lilo y Stitch, ¿cuál es el número de experimento de Stitch?', ['625', '626', '627', '636'], 1),
  Q(MOD, 'medio', 'En Grandes héroes, ¿cómo se llama la ciudad donde viven los protagonistas?', ['Nueva Tokio', 'San Fransokyo', 'Neo Francisco', 'Tokyoville'], 1),
  Q(MOD, 'medio', '¿Quién compuso las canciones de Moana y de Encanto?', ['Alan Menken', 'Randy Newman', 'Michael Giacchino', 'Lin-Manuel Miranda'], 3),
  Q(MOD, 'medio', 'En Encanto, ¿qué don tiene Luisa?', ['Hablar con animales', 'Fuerza sobrehumana', 'Hacer florecer plantas', 'Oír a gran distancia'], 1),
  Q(MOD, 'medio', '¿Qué actor puso la voz original de Maui en Moana?', ['Jason Momoa', 'Vin Diesel', 'Dwayne Johnson', 'Will Smith'], 2),
  Q(MOD, 'medio', 'En Raya y el último dragón, ¿cómo se llama la dragona?', ['Namaari', 'Sisu', 'Tuk Tuk', 'Chai'], 1),
  Q(MOD, 'medio', '¿Qué actriz puso la voz original de Elsa en Frozen?', ['Kristen Bell', 'Idina Menzel', 'Anne Hathaway', 'Anna Kendrick'], 1),
  // — Final
  Q(MOD, 'final', '¿Qué película de Disney ganó el Óscar a Mejor Película Animada en la ceremonia de 2017?', ['Moana', 'Zootopia', 'Kubo y la búsqueda del samurái'], 1),
  Q(MOD, 'final', '¿Cuál fue la película animada número 50 de Walt Disney Animation Studios?', ['La princesa y el sapo', 'Enredados', 'Frozen'], 1),
  Q(MOD, 'final', '¿Qué película de Disney ganó el Óscar a Mejor Película Animada en la ceremonia de 2022?', ['Raya y el último dragón', 'Encanto', 'Luca'], 1),

  /* ═════════════════════ PIXAR ═════════════════════ */
  // — Fácil
  Q(PIX, 'facil', 'En Toy Story, ¿cómo se llama el vaquero de juguete?', ['Woody', 'Buzz', 'Rex', 'Slinky'], 0),
  Q(PIX, 'facil', 'En Toy Story, ¿cómo se llama el astronauta de juguete?', ['Woody', 'Buzz Lightyear', 'Rex', 'Hamm'], 1),
  Q(PIX, 'facil', 'En Toy Story, ¿cómo se llama el niño dueño de los juguetes?', ['Sid', 'Andy', 'Bonnie', 'Max'], 1),
  Q(PIX, 'facil', 'En Buscando a Nemo, ¿qué tipo de pez es Nemo?', ['Pez globo', 'Pez cirujano', 'Pez payaso', 'Pez ángel'], 2),
  Q(PIX, 'facil', 'En Buscando a Nemo, ¿cómo se llama la pez azul con problemas de memoria?', ['Marlin', 'Dory', 'Gill', 'Bruce'], 1),
  Q(PIX, 'facil', 'En Intensamente, ¿cómo se llama la emoción amarilla que lidera la mente de Riley?', ['Tristeza', 'Furia', 'Alegría', 'Miedo'], 2),
  Q(PIX, 'facil', 'En Up, ¿qué usa Carl para hacer volar su casa?', ['Hélices', 'Globos', 'Cohetes', 'Paracaídas'], 1),
  Q(PIX, 'facil', 'En Monsters, Inc., ¿cómo se llama el monstruo grande, azul y peludo?', ['Mike', 'Randall', 'Sulley', 'Boo'], 2),
  Q(PIX, 'facil', 'En Ratatouille, ¿qué animal sueña con ser chef en París?', ['Un ratón', 'Una rata', 'Un conejo', 'Un gato'], 1),
  Q(PIX, 'facil', 'En WALL-E, ¿cuál es el trabajo del robot en la Tierra abandonada?', ['Plantar árboles', 'Cocinar', 'Compactar basura', 'Construir ciudades'], 2),
  Q(PIX, 'facil', 'En Cars, ¿cómo se llama el auto de carreras protagonista?', ['Mate', 'Rayo McQueen', 'Doc Hudson', 'Chick Hicks'], 1),
  Q(PIX, 'facil', 'En Coco, ¿en qué país está ambientada la historia?', ['Colombia', 'México', 'España', 'Cuba'], 1),
  Q(PIX, 'facil', '¿Qué celebración es el centro de la película Coco?', ['Navidad', 'Halloween', 'Día de Muertos', 'Carnaval'], 2),
  Q(PIX, 'facil', 'En Los Increíbles, ¿qué poder tiene el pequeño Dash?', ['Volar', 'Súper velocidad', 'Invisibilidad', 'Súper fuerza'], 1),
  Q(PIX, 'facil', 'En Valiente, ¿qué arma usa la princesa Mérida?', ['Una espada', 'Una lanza', 'Arco y flechas', 'Un hacha'], 2),
  Q(PIX, 'facil', 'En Luca, ¿qué son en realidad Luca y Alberto?', ['Sirenas', 'Delfines', 'Monstruos marinos', 'Pulpos'], 2),
  Q(PIX, 'facil', 'En Red (Turning Red), ¿en qué animal se transforma Mei cuando se emociona?', ['Un oso pardo', 'Un panda rojo', 'Un mapache', 'Un zorro rojo'], 1),
  // — Medio
  Q(PIX, 'medio', '¿Cuál fue el primer largometraje animado totalmente por computadora de la historia?', ['Antz', 'Toy Story', 'Shrek', 'Buscando a Nemo'], 1),
  Q(PIX, 'medio', 'En Buscando a Nemo, ¿cómo se llama el papá de Nemo?', ['Gill', 'Bruce', 'Marlin', 'Crush'], 2),
  Q(PIX, 'medio', 'En Intensamente, ¿cómo se llama la niña protagonista?', ['Riley', 'Mérida', 'Mei', 'Boo'], 0),
  Q(PIX, 'medio', 'En Up, ¿cómo se llama el perro que habla gracias a su collar?', ['Dug', 'Dante', 'Rex', 'Buster'], 0),
  Q(PIX, 'medio', 'En Ratatouille, ¿cómo se llama el chef fallecido que inspira a Remy?', ['Linguini', 'Anton Ego', 'Gusteau', 'Skinner'], 2),
  Q(PIX, 'medio', 'En Coco, ¿qué raza de perro es Dante?', ['Chihuahua', 'Labrador', 'Pastor alemán', 'Xoloitzcuintle'], 3),
  Q(PIX, 'medio', '¿Qué actor puso la voz original de Woody en Toy Story?', ['Tim Allen', 'Tom Hanks', 'Billy Crystal', 'Robin Williams'], 1),
  Q(PIX, 'medio', 'En Monsters, Inc., ¿qué energía descubren que es más poderosa que los gritos?', ['Los aplausos', 'Las lágrimas', 'Las risas', 'Los suspiros'], 2),
  Q(PIX, 'medio', 'En Monsters, Inc., ¿cómo se llama la niña pequeña que se cuela en el mundo de los monstruos?', ['Boo', 'Riley', 'Mei', 'Bonnie'], 0),
  Q(PIX, 'medio', 'En Cars, ¿cómo se llama el pueblo de la Ruta 66 donde se queda Rayo McQueen?', ['Villa Pistón', 'Radiador Springs', 'Ciudad Neumático', 'Pueblo Gasolina'], 1),
  Q(PIX, 'medio', 'En Buscando a Nemo, ¿cómo se llama el tiburón blanco que intenta no comer peces?', ['Crush', 'Gill', 'Bruce', 'Squirt'], 2),
  Q(PIX, 'medio', '¿En qué país está ambientada la película Valiente?', ['Irlanda', 'Noruega', 'Inglaterra', 'Escocia'], 3),
  Q(PIX, 'medio', 'En WALL-E, ¿cómo se llama el robot del que WALL-E se enamora?', ['AUTO', 'M-O', 'EVA', 'BURN-E'], 2),
  // — Final
  Q(PIX, 'final', '¿Cuál fue la primera película de Pixar en ganar el Óscar a Mejor Película Animada?', ['Toy Story', 'Buscando a Nemo', 'Monsters, Inc.'], 1),
  Q(PIX, 'final', '¿Cuál fue la primera película de Pixar nominada al Óscar a Mejor Película (no solo animada)?', ['WALL-E', 'Up', 'Ratatouille'], 1),
  Q(PIX, 'final', '¿Qué película de Pixar ganó el Óscar a Mejor Canción Original por «Recuérdame»?', ['Soul', 'Coco', 'Luca'], 1),

  /* ═════════════════════ DREAMWORKS (sin Shrek) ═════════════════════ */
  // — Fácil
  Q(DWK, 'facil', '¿Qué muestra el famoso logo de DreamWorks?', ['Un dragón volando', 'Un niño pescando sentado en la luna', 'Un cohete en el espacio', 'Un castillo mágico'], 1),
  Q(DWK, 'facil', 'En Kung Fu Panda, ¿qué animal es Po?', ['Un koala', 'Un panda rojo', 'Un oso pardo', 'Un panda gigante'], 3),
  Q(DWK, 'facil', '¿Qué platillo prepara el papá de Po en su restaurante?', ['Pizza', 'Tacos', 'Sushi', 'Fideos'], 3),
  Q(DWK, 'facil', 'En Cómo entrenar a tu dragón, ¿cómo se llama el dragón de Hipo?', ['Smaug', 'Chimuelo', 'Norberto', 'Draco'], 1),
  Q(DWK, 'facil', 'En Cómo entrenar a tu dragón, ¿qué pueblo habita la isla de Berk?', ['Piratas', 'Samuráis', 'Vikingos', 'Caballeros'], 2),
  Q(DWK, 'facil', 'En Madagascar, ¿qué animal es Alex?', ['Una cebra', 'Una jirafa', 'Un hipopótamo', 'Un león'], 3),
  Q(DWK, 'facil', '¿En qué zoológico viven Alex y sus amigos antes de escapar en Madagascar?', ['Zoológico del Bronx', 'Zoológico de Central Park', 'Zoológico de San Diego', 'Zoológico de Londres'], 1),
  Q(DWK, 'facil', '¿Cuál de estos personajes de Madagascar es un pingüino?', ['Julien', 'Marty', 'Skipper', 'Melman'], 2),
  Q(DWK, 'facil', '¿En qué época viven los protagonistas de Los Croods?', ['Edad Media', 'Prehistoria', 'El futuro', 'Antigua Roma'], 1),
  Q(DWK, 'facil', 'En El jefe en pañales, ¿cómo va vestido el bebé protagonista?', ['Con pijama', 'Con disfraz de dinosaurio', 'Con traje, corbata y maletín', 'Con uniforme escolar'], 2),
  Q(DWK, 'facil', 'En Trolls, ¿qué hacen todo el tiempo los trolls?', ['Pelear', 'Dormir', 'Cantar y bailar', 'Cocinar'], 2),
  Q(DWK, 'facil', 'En Megamente, ¿de qué color es la piel del protagonista?', ['Verde', 'Rojo', 'Azul', 'Morado'], 2),
  Q(DWK, 'facil', 'En Spirit, el corcel indomable, ¿qué animal es el protagonista?', ['Un lobo', 'Un caballo mustang', 'Un búfalo', 'Un águila'], 1),
  // — Medio
  Q(DWK, 'medio', '¿Qué película de DreamWorks de 1998 cuenta la historia de Moisés?', ['Antz', 'El príncipe de Egipto', 'Spirit', 'Chicken Run'], 1),
  Q(DWK, 'medio', 'En Kung Fu Panda, ¿quién es el villano, un leopardo de las nieves?', ['Lord Shen', 'Kai', 'Tai Lung', 'Tigresa'], 2),
  Q(DWK, 'medio', 'En Kung Fu Panda, ¿qué animal es el maestro Shifu?', ['Un panda gigante', 'Un panda rojo', 'Un lémur', 'Un mapache'], 1),
  Q(DWK, 'medio', 'En Kung Fu Panda, ¿cuál de Los Cinco Furiosos es una felina?', ['Mantis', 'Grulla', 'Víbora', 'Tigresa'], 3),
  Q(DWK, 'medio', '¿Cómo se llama el joven vikingo protagonista de Cómo entrenar a tu dragón?', ['Estoico', 'Patán', 'Hipo', 'Bocón'], 2),
  Q(DWK, 'medio', '¿A qué especie de dragón pertenece Chimuelo?', ['Pesadilla Monstruosa', 'Cremallerus', 'Furia Nocturna', 'Muerte Susurrante'], 2),
  Q(DWK, 'medio', '¿Quién es el villano de Cómo entrenar a tu dragón 2, que controla dragones?', ['Alvin el Traidor', 'Eret', 'Drago Bludvist', 'Valka'], 2),
  Q(DWK, 'medio', 'En Madagascar, ¿qué animal es el rey Julien?', ['Un mono', 'Un lémur', 'Una suricata', 'Una ardilla'], 1),
  Q(DWK, 'medio', '¿Cuál de estos personajes de Madagascar NO es un pingüino?', ['Skipper', 'Kowalski', 'El rey Julien', 'Rico'], 2),
  Q(DWK, 'medio', 'En Vecinos invasores, ¿qué animal es RJ?', ['Un zorrillo', 'Una ardilla', 'Una tortuga', 'Un mapache'], 3),
  Q(DWK, 'medio', 'En Megamente, ¿cómo se llama el superhéroe rival del protagonista?', ['Titán', 'Metro Man', 'Minion', 'Hal'], 1),
  Q(DWK, 'medio', '¿Qué comediante puso la voz original de Barry B. Benson en Bee Movie?', ['Jim Carrey', 'Jerry Seinfeld', 'Adam Sandler', 'Ben Stiller'], 1),
  Q(DWK, 'medio', '¿Qué cantante rockero interpretó las canciones de Spirit, el corcel indomable?', ['Bon Jovi', 'Sting', 'Bryan Adams', 'Phil Collins'], 2),
  Q(DWK, 'medio', "¿Qué cantante está detrás del éxito «Can't Stop the Feeling!», de la película Trolls?", ['Bruno Mars', 'Justin Timberlake', 'Pharrell Williams', 'Ed Sheeran'], 1),
  Q(DWK, 'medio', 'En Robot salvaje, ¿dónde queda varada la robot Roz?', ['En una isla deshabitada', 'En un desierto', 'En una gran ciudad', 'En la Luna'], 0),
  Q(DWK, 'medio', '¿Qué actor puso la voz original del bebé en El jefe en pañales?', ['Alec Baldwin', 'Steve Carell', 'Seth Rogen', 'Bill Murray'], 0),
  // — Final
  Q(DWK, 'final', '¿Quiénes fundaron DreamWorks en 1994?', ['Steven Spielberg, Jeffrey Katzenberg y David Geffen', 'Steven Spielberg, George Lucas y Francis Ford Coppola', 'Jeffrey Katzenberg, John Lasseter y Steve Jobs'], 0),
  Q(DWK, 'final', '¿Qué película de DreamWorks compitió contra WALL-E por el Óscar a Mejor Película Animada?', ['Madagascar 2', 'Kung Fu Panda', 'Monstruos vs. Alienígenas'], 1),
  Q(DWK, 'final', '¿Qué dos cantantes grabaron la versión pop de «When You Believe», canción de El príncipe de Egipto?', ['Whitney Houston y Mariah Carey', 'Céline Dion y Barbra Streisand', 'Beyoncé y Alicia Keys'], 0),

  /* ═════════════════════ SHREK ═════════════════════ */
  // — Fácil
  Q(SHR, 'facil', '¿Qué es Shrek?', ['Un troll', 'Un ogro', 'Un duende', 'Un gigante'], 1),
  Q(SHR, 'facil', '¿Qué animal acompaña a Shrek en su aventura?', ['Un caballo', 'Un perro', 'Un burro', 'Un dragón'], 2),
  Q(SHR, 'facil', '¿Cómo se llama la princesa que se enamora de Shrek?', ['Bella', 'Cenicienta', 'Blancanieves', 'Fiona'], 3),
  Q(SHR, 'facil', '¿Dónde vive Shrek al comienzo de la primera película?', ['En un castillo', 'En un pantano', 'En una cueva', 'En una cabaña del bosque'], 1),
  Q(SHR, 'facil', '¿Cómo se llama el pequeño y malvado lord que gobierna Duloc?', ['Lord Farquaad', 'Rey Harold', 'Príncipe Encantador', 'Rumpelstiltskin'], 0),
  Q(SHR, 'facil', 'En Shrek 2, ¿a qué reino viajan Shrek y Fiona para conocer a los padres de ella?', ['Duloc', 'Camelot', 'Muy Muy Lejano', 'Arendelle'], 2),
  Q(SHR, 'facil', '¿Qué personaje de Shrek es un hombrecito de jengibre?', ['Pinocho', 'Gingy', 'El Gato con Botas', 'Lord Farquaad'], 1),
  Q(SHR, 'facil', 'En la primera película de Shrek, ¿de quién se enamora Burro?', ['De una vaca', 'De una hada', 'De una dragona', 'De una princesa'], 2),
  Q(SHR, 'facil', '¿Cuál de estos personajes usa botas y espada?', ['Burro', 'Pinocho', 'Gingy', 'El Gato con Botas'], 3),
  Q(SHR, 'facil', '¿Quién es la villana de Shrek 2 que intenta separar a Shrek y Fiona?', ['La Reina Malvada', 'Hada Madrina', 'Úrsula', 'Madame Mim'], 1),
  // — Medio
  Q(SHR, 'medio', '¿Qué comediante mexicano dio voz a Burro en el doblaje latinoamericano de Shrek?', ['Eugenio Derbez', 'Omar Chaparro', 'Adal Ramones', 'Franco Escamilla'], 0),
  Q(SHR, 'medio', '¿Qué actor puso la voz original de Burro en inglés?', ['Mike Myers', 'Eddie Murphy', 'Antonio Banderas', 'Jim Carrey'], 1),
  Q(SHR, 'medio', '¿Qué actor español puso la voz original del Gato con Botas?', ['Javier Bardem', 'Antonio Banderas', 'Eduardo Noriega', 'Gael García Bernal'], 1),
  Q(SHR, 'medio', '¿En qué película de la saga debuta el Gato con Botas?', ['Shrek', 'Shrek 2', 'Shrek Tercero', 'Shrek para siempre'], 1),
  Q(SHR, 'medio', '¿Qué grupo canta «All Star», la canción que suena al inicio de la primera película de Shrek?', ['Green Day', 'Smash Mouth', 'Blink-182', 'Weezer'], 1),
  Q(SHR, 'medio', '¿Cuántos hijos tienen Shrek y Fiona?', ['2', '3', '4', '5'], 1),
  Q(SHR, 'medio', '¿Quién es el villano de Shrek para siempre, que engaña a Shrek con un contrato?', ['Lord Farquaad', 'Príncipe Encantador', 'Rumpelstiltskin', 'Capitán Garfio'], 2),
  Q(SHR, 'medio', '¿Cómo se llama el vanidoso hijo del Hada Madrina?', ['Lord Farquaad', 'Príncipe Encantador', 'Rey Harold', 'Arturo'], 1),
  Q(SHR, 'medio', '¿Qué famoso bandido del bosque y sus alegres compañeros enfrenta Fiona con artes marciales?', ['Robin Hood', 'Peter Pan', 'Zorro', 'Aladdín'], 0),
  // — Final
  Q(SHR, 'final', '¿Qué película ganó el primer Óscar a Mejor Película Animada, entregado en 2002?', ['Monsters, Inc.', 'Shrek', 'Jimmy Neutrón'], 1),
  Q(SHR, 'final', '¿En qué libro ilustrado para niños se basa la primera película de Shrek?', ['«Shrek!», de William Steig', '«El gigante egoísta», de Oscar Wilde', '«Jack y las habichuelas mágicas»'], 0),
  Q(SHR, 'final', '¿Qué actriz puso la voz original de Fiona?', ['Julia Roberts', 'Reese Witherspoon', 'Cameron Diaz'], 2),

  /* ═════════════════════ BONUS RELÁMPAGO ═════════════════════ */
  Q(MIX, 'bonus', '¿Qué animal es el sabio maestro Oogway de Kung Fu Panda?', ['Una grulla', 'Un ganso', 'Una tortuga', 'Un panda rojo'], 2),
  Q(MIX, 'bonus', '¿Qué princesa pierde un zapato de cristal al huir del baile?', ['Aurora', 'Cenicienta', 'Bella', 'Blancanieves'], 1),
  Q(MIX, 'bonus', '¿Qué fruta envenenada come Blancanieves?', ['Una pera', 'Una manzana', 'Una uva', 'Un durazno'], 1),
  Q(MIX, 'bonus', '¿En qué país vive Po, el panda de Kung Fu Panda?', ['Japón', 'China', 'Tailandia', 'Corea'], 1),
  Q(MIX, 'bonus', '¿Qué princesa de Disney tiene un cabello mágico larguísimo?', ['Elsa', 'Mérida', 'Rapunzel', 'Bella'], 2),
  Q(MIX, 'bonus', '¿Cómo se llama la hipopótamo de Madagascar?', ['Gloria', 'Melman', 'Marty', 'Julien'], 0),
  Q(MIX, 'bonus', '¿Cómo se llama la novia de Mickey Mouse?', ['Daisy', 'Minnie', 'Clarabella', 'Cenicienta'], 1),
  Q(MIX, 'bonus', 'En Intensamente, ¿de qué color es Tristeza?', ['Verde', 'Rojo', 'Azul', 'Morado'], 2),
  Q(MIX, 'bonus', '¿Cómo se llama el protagonista de Coco?', ['Héctor', 'Miguel', 'Ernesto', 'Dante'], 1),
  Q(MIX, 'bonus', '¿Quién es el villano de Aladdín?', ['Scar', 'Hades', 'Jafar', 'Gastón'], 2),
  Q(MIX, 'bonus', '¿Qué título recibe Po al final de la primera película de Kung Fu Panda?', ['Guerrero Dragón', 'Maestro Panda', 'Rey del Valle', 'Furia Dorada'], 0),
  Q(MIX, 'bonus', '¿Qué animal es Dumbo?', ['Un hipopótamo', 'Un elefante', 'Un rinoceronte', 'Un ratón'], 1),
  Q(MIX, 'bonus', 'En Toy Story, ¿qué dinosaurio verde y miedoso es amigo de Woody?', ['Rex', 'Hamm', 'Slinky', 'Buzz'], 0),
  Q(MIX, 'bonus', '¿De qué color es Shrek?', ['Azul', 'Verde', 'Gris', 'Naranja'], 1),
  Q(MIX, 'bonus', 'En La Bella y la Bestia, ¿qué flor encantada marca el tiempo que tiene la Bestia para romper el hechizo?', ['Un tulipán', 'Una rosa', 'Un girasol', 'Una orquídea'], 1),
  Q(MIX, 'bonus', '¿Qué le crece a Pinocho cuando miente?', ['La nariz', 'Las orejas', 'El cabello', 'Las manos'], 0),
];
