'use strict';

/**
 * ═══════════════════════════════════════════════
 *  GOLDEN TRIVIA SHOW — PAQUETE: ANIME
 * ═══════════════════════════════════════════════
 *  Nombres como se conocen en Latinoamérica.
 *  Se carga solo (archivo `trivia-questions-*.js`). Para quitarlo, borra el archivo.
 *  Formato: Q(categoria, nivel, pregunta, opciones, correcta)  ·  correcta = índice (desde 0).
 */

const Q = (categoria, nivel, pregunta, opciones, correcta) => ({ categoria, nivel, pregunta, opciones, correcta });
const ANI = 'Anime';

module.exports = [
  /* ═══════ FÁCIL ═══════ */
  Q(ANI, 'facil', 'En Dragon Ball, ¿cómo se llama el protagonista saiyajin que ama pelear?', ['Vegeta', 'Gokú', 'Krilin', 'Piccolo'], 1),
  Q(ANI, 'facil', 'En Pokémon, ¿qué Pokémon eléctrico acompaña a Ash?', ['Pikachu', 'Raichu', 'Pichu', 'Jolteon'], 0),
  Q(ANI, 'facil', 'En Naruto, ¿qué sueña con ser Naruto Uzumaki?', ['Samurái', 'Hokage', 'Pirata', 'Cazador'], 1),
  Q(ANI, 'facil', 'En One Piece, ¿cómo se llama el capitán de los Sombrero de Paja?', ['Zoro', 'Sanji', 'Luffy', 'Usopp'], 2),
  Q(ANI, 'facil', '¿En qué anime el joven Tanjiro lucha contra demonios para curar a su hermana?', ['Demon Slayer', 'Bleach', 'Fairy Tail', 'Naruto'], 0),
  Q(ANI, 'facil', '¿Cómo se llama el gato robot azul del futuro con un bolsillo mágico?', ['Doraemon', 'Garfield', 'Kero', 'Luna'], 0),
  Q(ANI, 'facil', 'En Latinoamérica, ¿cómo se llama la protagonista de Sailor Moon?', ['Amy', 'Rei', 'Serena', 'Mina'], 2),
  Q(ANI, 'facil', '¿Cuántos años tiene Shin Chan?', ['3', '4', '5', '7'], 2),
  Q(ANI, 'facil', 'En Dragon Ball, ¿cuántas esferas del dragón hay que reunir?', ['5', '6', '7', '9'], 2),
  Q(ANI, 'facil', 'En Pokémon, ¿en qué se evoluciona el ratón eléctrico compañero de Ash?', ['Raichu', 'Pichu', 'Plusle', 'Magneton'], 0),
  Q(ANI, 'facil', 'En Ataque a los Titanes, ¿cómo se llama el protagonista?', ['Armin', 'Eren', 'Levi', 'Mikasa'], 1),
  Q(ANI, 'facil', 'En Dragon Ball Z, ¿cómo se llama el orgulloso príncipe de los saiyajin?', ['Vegeta', 'Gohan', 'Trunks', 'Nappa'], 0),
  Q(ANI, 'facil', 'En Naruto, ¿cómo se llama el zorro demonio que vive dentro de Naruto?', ['Shukaku', 'Kurama', 'Gyuki', 'Matatabi'], 1),
  Q(ANI, 'facil', '¿Cómo se llama la película de Studio Ghibli en la que una niña entra al mundo de los espíritus?', ['Mi vecino Totoro', 'El viaje de Chihiro', 'Ponyo', 'Kiki'], 1),
  Q(ANI, 'facil', 'En My Hero Academia, ¿cuál es el nombre del protagonista?', ['Katsuki Bakugo', 'Shoto Todoroki', 'Izuku Midoriya', 'Tenya Iida'], 2),
  Q(ANI, 'facil', 'En Los Caballeros del Zodiaco, ¿cómo se llama el protagonista, caballero de Pegaso?', ['Seiya', 'Shiryu', 'Hyoga', 'Ikki'], 0),
  Q(ANI, 'facil', '¿Cómo se le llama al cómic japonés?', ['Manhua', 'Manga', 'Manhwa', 'Comic strip'], 1),
  Q(ANI, 'facil', 'En Pokémon, ¿cuál es el Pokémon de fuego inicial de la región de Kanto?', ['Charmander', 'Cyndaquil', 'Torchic', 'Vulpix'], 0),
  Q(ANI, 'facil', 'En Dragon Ball, ¿cómo se llama el maestro pervertido de Gokú que vive en una isla?', ['Maestro Roshi', 'Karin', 'Mr. Satán', 'Dende'], 0),

  /* ═══════ MEDIO ═══════ */
  Q(ANI, 'medio', 'En Death Note, ¿cómo se llama el dios de la muerte que acompaña a Light?', ['Rem', 'Ryuk', 'L', 'Misa'], 1),
  Q(ANI, 'medio', 'En Fullmetal Alchemist, ¿cómo se llaman los hermanos protagonistas?', ['Eren y Armin', 'Edward y Alphonse', 'Naruto y Sasuke', 'Gon y Killua'], 1),
  Q(ANI, 'medio', 'En Naruto, ¿cómo se llama el mejor amigo y rival de Naruto?', ['Kakashi', 'Neji', 'Sasuke', 'Shikamaru'], 2),
  Q(ANI, 'medio', 'En Dragon Ball, ¿cuál es la técnica insignia de Gokú?', ['Kamehameha', 'Final Flash', 'Rasengan', 'Chidori'], 0),
  Q(ANI, 'medio', 'En Dragon Ball Z, ¿quién destruyó el planeta natal de los saiyajin?', ['Cell', 'Freezer', 'Majin Buu', 'Broly'], 1),
  Q(ANI, 'medio', 'En Hunter x Hunter, ¿cómo se llama el protagonista?', ['Killua', 'Kurapika', 'Leorio', 'Gon'], 3),
  Q(ANI, 'medio', 'En Demon Slayer, ¿cómo se llama la hermana de Tanjiro convertida en demonio?', ['Mitsuri', 'Shinobu', 'Nezuko', 'Kanao'], 2),
  Q(ANI, 'medio', '¿Cuántos Pokémon tiene la primera generación (Kanto)?', ['100', '151', '200', '251'], 1),
  Q(ANI, 'medio', 'En Pokémon, ¿cuál es el pueblo natal de Ash?', ['Pueblo Paleta', 'Ciudad Verde', 'Ciudad Plateada', 'Pueblo Lavanda'], 0),
  Q(ANI, 'medio', 'En Digimon, ¿cuál es el Digimon compañero de Tai?', ['Gabumon', 'Agumon', 'Patamon', 'Biyomon'], 1),
  Q(ANI, 'medio', 'En Sailor Moon, ¿cómo se llama la gata negra que acompaña a la protagonista?', ['Artemis', 'Diana', 'Luna', 'Mimi'], 2),
  Q(ANI, 'medio', 'En Bleach, ¿cómo se llama el protagonista de cabello naranja?', ['Renji', 'Ichigo', 'Uryu', 'Byakuya'], 1),
  Q(ANI, 'medio', 'En Jujutsu Kaisen, ¿cómo se llama el protagonista?', ['Megumi Fushiguro', 'Satoru Gojo', 'Yuji Itadori', 'Nobara Kugisaki'], 2),
  Q(ANI, 'medio', '¿Quién dirigió «El viaje de Chihiro»?', ['Makoto Shinkai', 'Hayao Miyazaki', 'Satoshi Kon', 'Mamoru Hosoda'], 1),
  Q(ANI, 'medio', 'En Spy x Family, ¿cómo se llama la niña que lee mentes?', ['Anya', 'Yor', 'Becky', 'Emile'], 0),
  Q(ANI, 'medio', 'En Chainsaw Man, ¿cómo se llama el protagonista?', ['Aki', 'Power', 'Denji', 'Makima'], 2),
  Q(ANI, 'medio', 'En One Piece, ¿cómo se llama el reno médico del grupo?', ['Franky', 'Brook', 'Chopper', 'Nami'], 2),
  Q(ANI, 'medio', 'En One Piece, ¿qué poder obtiene el capitán de los Sombrero de Paja al comer una Fruta del Diablo?', ['Fuego', 'Cuerpo de goma', 'Invisibilidad', 'Hielo'], 1),
  Q(ANI, 'medio', 'En Dragon Ball, ¿cómo se llama el hijo mayor de Gokú y Milk?', ['Goten', 'Trunks', 'Gohan', 'Uub'], 2),

  /* ═══════ FINAL (se usan 2 opciones) ═══════ */
  Q(ANI, 'final', '¿Qué estudio japonés creó «El viaje de Chihiro»?', ['Studio Ghibli', 'Toei Animation', 'Madhouse'], 0),
  Q(ANI, 'final', '¿Quién creó Dragon Ball?', ['Akira Toriyama', 'Eiichiro Oda', 'Masashi Kishimoto'], 0),
  Q(ANI, 'final', '¿Quién creó One Piece?', ['Eiichiro Oda', 'Tite Kubo', 'Hajime Isayama'], 0),
  Q(ANI, 'final', '¿Quién creó Sailor Moon?', ['Naoko Takeuchi', 'Rumiko Takahashi', 'Hiromu Arakawa'], 0),
  Q(ANI, 'final', '¿Cuántas colas tiene el zorro demonio que vive dentro de Naruto?', ['9', '7', '10'], 0),

  /* ═══════ BONUS ═══════ */
  Q(ANI, 'bonus', '¿De qué color es el Pokémon eléctrico más famoso, compañero de Ash?', ['Rojo', 'Azul', 'Amarillo', 'Verde'], 2),
  Q(ANI, 'bonus', '¿Qué Pokémon duerme tanto que bloquea los caminos?', ['Snorlax', 'Slowpoke', 'Jigglypuff', 'Psyduck'], 0),
  Q(ANI, 'bonus', '¿Cómo se llama la aldea ninja de Naruto?', ['Konoha', 'Suna', 'Kiri', 'Iwa'], 0),
  Q(ANI, 'bonus', '¿Cómo se llama la técnica de Naruto que crea muchos clones suyos?', ['Rasengan', 'Chidori', 'Clones de Sombra', 'Sexy Jutsu'], 2),
  Q(ANI, 'bonus', 'En Pokémon, ¿en qué se evoluciona primero el Pokémon de fuego inicial de Kanto?', ['Charizard', 'Charmeleon', 'Charjabug', 'Charcadet'], 1),
  Q(ANI, 'bonus', 'En El viaje de Chihiro, ¿cómo se llama el niño-dragón amigo de Chihiro?', ['Kamaji', 'Haku', 'Yubaba', 'Sin Cara'], 1),
  Q(ANI, 'bonus', '¿Cómo se llama el niño al que ayuda el gato robot azul del futuro?', ['Suneo', 'Gigante', 'Nobita', 'Dekisugi'], 2),
  Q(ANI, 'bonus', '¿De qué color se vuelve el cabello de Gokú al transformarse en Super Saiyajin?', ['Rojo', 'Rubio', 'Azul', 'Blanco'], 1),
];
