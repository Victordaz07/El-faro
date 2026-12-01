# Faro en la Tormenta: música lo-fi retro para Suno

Todo lo necesario para generar la música del juego en Suno. **Toda la banda sonora es lo-fi retro** (cinta, vinilo suave, sintes de 16 bits) con mezcla limpia y profesional, en 3 ánimos. Aquí está el inventario de lo que hace falta y la lista de prompts en el orden en que conviene hacerlos. La misma lista está en [`musica-suno.json`](musica-suno.json) para que el bot la lea.

## Cómo va a funcionar en el juego

- En **Ajustes** aparece un selector de música con 3 ánimos, más la música actual (hecha por código) como cuarta opción mientras llegan las pistas:
  - **Calma** (lo-fi indie suave): Lo-fi retro tranquilo y acogedor: teclados cálidos en cinta, melodías de 16 bits suaves, kalimba, arpa y mar de fondo.
  - **Puerto** (lo-fi urbano marino): Lo-fi retro con ritmos urbanos (boom bap, chill trap, reggaetón y dembow lentos) y sabor a mar: steel pan, marimba, guitarra de nylon, bajo profundo, olas y gaviotas.
  - **Tormenta** (lo-fi rock suave y power): Lo-fi retro con guitarras: rock suave (guitarras limpias saturadas en cinta) en menús y mares tranquilos; rock power retro (guitarras con fuerza y sintes de 16 bits) en jefes y batallas.
- Cada ánimo tiene **las mismas 21 pistas**. Al cambiarlo, cambian todas a la vez.
- Cada mundo, cada modo y cada jefe tiene su propia pista. Las pantallas de ganar, perder y pausa también.
- Las 3 versiones de una misma pista comparten **tempo y tono**, así suenan a la misma banda sonora tocada de 3 maneras distintas.
- Yo recorto las pistas para que se repitan sin cortes, las comprimo y las cargo solo cuando se necesitan (si las meto todas dentro del juego, pesaría cientos de MB).

## Inventario (21 pistas × 3 ánimos = 63)

| # | Pista | Tipo | Dónde suena | Tempo y tono | Rock |
|---|---|---|---|---|---|
| 1 | **Menú principal** (`menu`) | bucle | Menú principal y pantalla de carga | 78 BPM, A minor | lo-fi rock suave |
| 2 | **Mapa y pantallas** (`taller`) | bucle | Mapa de niveles, Arsenal, Colección, Investigación, Mercado, Logros, Bestiario | 72 BPM, D major | lo-fi rock suave |
| 3 | **Pausa** (`pausa`) | bucle suave | Menú de pausa (suena bajito encima de la partida) | 60 BPM, F major | lo-fi rock suave |
| 4 | **Victoria** (`victoria`) | jingle corto | Pantalla de ganar (nivel, modo o récord) | 100 BPM, C major | lo-fi rock power |
| 5 | **Derrota** (`derrota`) | jingle corto | Pantalla de perder | 66 BPM, D minor | lo-fi rock suave |
| 6 | **Bahía Tranquila** (`bahia`) | bucle | Mundo 1 en campaña, Infinito, Pruebas y Aguante | 86 BPM, D major | lo-fi rock suave |
| 7 | **Arrecife Rojo** (`arrecife`) | bucle | Mundo 2 | 90 BPM, E dorian | lo-fi rock melódico |
| 8 | **Mar Helado** (`helado`) | bucle | Mundo 3 | 80 BPM, F# minor | lo-fi rock suave |
| 9 | **Volcán Submarino** (`volcan`) | bucle | Mundo 4 | 96 BPM, D phrygian | lo-fi rock power |
| 10 | **El Abismo** (`abismo`) | bucle | Mundo 5 | 70 BPM, B minor | lo-fi rock suave |
| 11 | **Modo Costa** (`costa`) | bucle | Modo Costa | 104 BPM, G minor | lo-fi rock power |
| 12 | **Asedio pirata** (`asedio`) | bucle | Asedio pirata | 110 BPM, A minor | lo-fi rock power |
| 13 | **Travesía** (`travesia`) | bucle | Travesía | 92 BPM, E major | lo-fi rock melódico |
| 14 | **Escolta** (`escolta`) | bucle | Escolta | 88 BPM, B flat major | lo-fi rock melódico |
| 15 | **Kraken** (`kraken`) | bucle de jefe | Jefe del mundo 1 (nivel 10, Costa e Infinito) | 128 BPM, D minor | lo-fi rock power |
| 16 | **Rey Cangrejo** (`cangrejo`) | bucle de jefe | Jefe del mundo 2 | 136 BPM, E minor | lo-fi rock power |
| 17 | **Serpiente de Hielo** (`serpiente`) | bucle de jefe | Jefe del mundo 3 | 124 BPM, F# minor | lo-fi rock power |
| 18 | **Titán de Magma** (`titan`) | bucle de jefe | Jefe del mundo 4 | 100 BPM, C minor | lo-fi rock power |
| 19 | **Leviatán** (`leviatan`) | bucle de jefe | Jefe del mundo 5 | 110 BPM, B minor | lo-fi rock power |
| 20 | **Mega barco pirata** (`megabarco`) | bucle de jefe | Mini jefe de la Costa (oleadas 8 y 12) | 132 BPM, G minor | lo-fi rock power |
| 21 | **Capitán pirata** (`capitan`) | bucle de jefe | Jefe del Asedio pirata | 140 BPM, A minor | lo-fi rock power |

No llevan pista propia (usan la de su mundo): Infinito, Aguante, Pruebas del faro y Desafío diario. El tutorial usa la del Menú.

## Cómo generar cada una en Suno

1. Modo **Custom**, con **Instrumental** activado.
2. **Style of Music:** pega el texto de *Style*.
3. **Exclude Styles** (si tu versión lo tiene): `vocals, singing, lyrics, rap verses, spoken word, fade out, harsh noise, muffled low quality, modern EDM drop`.
4. **Lyrics:** pega el bloque de *Lyrics* (son solo marcas de estructura, no tiene letra).
5. **Título:** el que indica cada pista.
6. Escucha las 2 versiones y descarga **la mejor en MP3**, con el **nombre exacto del archivo** (por ejemplo `calma-menu.mp3`).
7. Cuando termines una fase, mándame los MP3 en un zip. Puedes mandar también la segunda versión con `-b` al final (por ejemplo `calma-menu-b.mp3`) si dudas entre las dos.

**Qué revisar al escuchar:** que suene lo-fi retro pero nítido (no apagado ni con ruido fuerte), que no tenga voces, que no se desvanezca al final y que la energía se mantenga pareja. Los jingles de ganar y perder pueden salir largos: yo corto los primeros 15-20 segundos. Si a una pista le sale voz, regenérala.

**Orden recomendado:** haz primero la Fase 1 completa (18 pistas) y mándamela. Así la pongo en el juego, la pruebas en el celular y corregimos el estilo antes de generar las otras 45.


---

## Fase 1: lo que más se escucha

### 1. Faro - Calma - Menú principal

Archivo: `calma-menu.mp3` · bucle · Menú principal y pantalla de carga

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, cozy indie game main theme, celtic harp, kalimba, felt piano melody, warm strings, soft hand percussion, distant waves, hopeful and a little mysterious, a lighthouse glowing on a stormy night sea, inviting, main theme of the game with a memorable rising melody, 78 BPM, A minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 2. Faro - Puerto - Menú principal

Archivo: `puerto-menu.mp3` · bucle · Menú principal y pantalla de carga

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, chill lo-fi hip hop beat, dusty drums, steel pan melody, nylon guitar, warm sub bass, vinyl crackle, ocean waves and distant seagulls, hopeful and a little mysterious, a lighthouse glowing on a stormy night sea, inviting, main theme of the game with a memorable rising melody, 78 BPM, A minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 3. Faro - Tormenta - Menú principal

Archivo: `tormenta-menu.mp3` · bucle · Menú principal y pantalla de carga

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, soft rock instrumental, clean electric guitar arpeggios with chorus, warm bass, brushed drums, memorable lead guitar melody, gentle strings, hopeful and a little mysterious, a lighthouse glowing on a stormy night sea, inviting, main theme of the game with a memorable rising melody, 78 BPM, A minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 4. Faro - Calma - Bahía Tranquila

Archivo: `calma-bahia.mp3` · bucle · Mundo 1 en campaña, Infinito, Pruebas y Aguante

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, upbeat indie adventure, kalimba and marimba riff, plucked strings, light toms, flute melody, adventurous but friendly, first waves of sea monsters, hopeful, gentle tension, seagulls and calm bay, 86 BPM, D major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 5. Faro - Puerto - Bahía Tranquila

Archivo: `puerto-bahia.mp3` · bucle · Mundo 1 en campaña, Infinito, Pruebas y Aguante

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, tropical urban beat, soft reggaeton rhythm, steel pan riff, marimba, nylon guitar, round bass, adventurous but friendly, first waves of sea monsters, hopeful, gentle tension, seagulls and calm bay, 86 BPM, D major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 6. Faro - Tormenta - Bahía Tranquila

Archivo: `tormenta-bahia.mp3` · bucle · Mundo 1 en campaña, Infinito, Pruebas y Aguante

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, upbeat soft rock, clean crunchy guitar riff, driving bass, steady drums, catchy lead guitar, adventurous but friendly, first waves of sea monsters, hopeful, gentle tension, seagulls and calm bay, 86 BPM, D major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 7. Faro - Calma - Victoria

Archivo: `calma-victoria.mp3` · jingle corto · Pantalla de ganar (nivel, modo o récord)

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, short indie victory fanfare, bright strings, glockenspiel, harp glissando, warm brass swell, triumphant short fanfare, the storm clears and the lighthouse wins, joyful and bright, 100 BPM, C major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, short 20 second jingle, clear ending, no vocals
```
Lyrics:
```
[Instrumental]
[Short Intro]
[Fanfare]
[Final Chord]
[End]
```

### 8. Faro - Puerto - Victoria

Archivo: `puerto-victoria.mp3` · jingle corto · Pantalla de ganar (nivel, modo o récord)

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, short celebratory urban fanfare, punchy dembow drums, steel pan hook, brass stabs, festive, triumphant short fanfare, the storm clears and the lighthouse wins, joyful and bright, 100 BPM, C major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, short 20 second jingle, clear ending, no vocals
```
Lyrics:
```
[Instrumental]
[Short Intro]
[Fanfare]
[Final Chord]
[End]
```

### 9. Faro - Tormenta - Victoria

Archivo: `tormenta-victoria.mp3` · jingle corto · Pantalla de ganar (nivel, modo o récord)

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, short power rock victory anthem, big distorted guitar chords, cymbal crashes, heroic lead guitar, triumphant short fanfare, the storm clears and the lighthouse wins, joyful and bright, 100 BPM, C major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, short 20 second jingle, clear ending, no vocals
```
Lyrics:
```
[Instrumental]
[Short Intro]
[Fanfare]
[Final Chord]
[End]
```

### 10. Faro - Calma - Derrota

Archivo: `calma-derrota.mp3` · jingle corto · Pantalla de perder

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, short sad indie piano and cello phrase, soft harp, fading waves, short sad defeat theme, the light goes out, melancholic but encouraging to try again, 66 BPM, D minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, short 20 second jingle, clear ending, no vocals
```
Lyrics:
```
[Instrumental]
[Short Intro]
[Fanfare]
[Final Chord]
[End]
```

### 11. Faro - Puerto - Derrota

Archivo: `puerto-derrota.mp3` · jingle corto · Pantalla de perder

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, short melancholic lo-fi phrase, detuned electric piano, slow sub bass, soft rain, short sad defeat theme, the light goes out, melancholic but encouraging to try again, 66 BPM, D minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, short 20 second jingle, clear ending, no vocals
```
Lyrics:
```
[Instrumental]
[Short Intro]
[Fanfare]
[Final Chord]
[End]
```

### 12. Faro - Tormenta - Derrota

Archivo: `tormenta-derrota.mp3` · jingle corto · Pantalla de perder

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, short slow rock ballad phrase, clean guitar and soft distorted guitar swell, slow drums, short sad defeat theme, the light goes out, melancholic but encouraging to try again, 66 BPM, D minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, short 20 second jingle, clear ending, no vocals
```
Lyrics:
```
[Instrumental]
[Short Intro]
[Fanfare]
[Final Chord]
[End]
```

### 13. Faro - Calma - Pausa

Archivo: `calma-pausa.mp3` · bucle suave · Menú de pausa (suena bajito encima de la partida)

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, minimal ambient indie, slow felt piano notes, soft harp, airy pads, gentle sea ambience, suspended, breathing, time stopped, very soft and minimal, no drums, 60 BPM, F major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, very soft, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ambient Intro]
[Soft Theme]
[Ambient]
[Soft Theme]
[End - no fade out]
```

### 14. Faro - Puerto - Pausa

Archivo: `puerto-pausa.mp3` · bucle suave · Menú de pausa (suena bajito encima de la partida)

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, minimal lo-fi ambient, soft electric piano chords, filtered pads, no drums, faint ocean waves, suspended, breathing, time stopped, very soft and minimal, no drums, 60 BPM, F major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, very soft, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ambient Intro]
[Soft Theme]
[Ambient]
[Soft Theme]
[End - no fade out]
```

### 15. Faro - Tormenta - Pausa

Archivo: `tormenta-pausa.mp3` · bucle suave · Menú de pausa (suena bajito encima de la partida)

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, ambient clean guitar with long reverb and volume swells, soft bass notes, no drums, suspended, breathing, time stopped, very soft and minimal, no drums, 60 BPM, F major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, very soft, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ambient Intro]
[Soft Theme]
[Ambient]
[Soft Theme]
[End - no fade out]
```

### 16. Faro - Calma - Kraken

Archivo: `calma-kraken.mp3` · bucle de jefe · Jefe del mundo 1 (nivel 10, Costa e Infinito)

Style:
```
lo-fi retro epic boss music, warm tape saturation, 16-bit synth arpeggios layered with epic indie orchestral boss battle, taiko drums, low brass, fast staccato strings, cello ostinato, dramatic harp runs, giant kraken rises from the depths, tentacles smashing, epic and terrifying, huge low brass, 128 BPM, D minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 17. Faro - Puerto - Kraken

Archivo: `puerto-kraken.mp3` · bucle de jefe · Jefe del mundo 1 (nivel 10, Costa e Infinito)

Style:
```
lo-fi retro hard urban boss beat, crunchy cassette drums, aggressive 16-bit synth lead layered with epic dark trap boss beat, heavy 808s, fast hi-hats, cinematic low brass stabs, deep distorted sub, giant kraken rises from the depths, tentacles smashing, epic and terrifying, huge low brass, 128 BPM, D minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 18. Faro - Tormenta - Kraken

Archivo: `tormenta-kraken.mp3` · bucle de jefe · Jefe del mundo 1 (nivel 10, Costa e Infinito)

Style:
```
lo-fi retro power rock boss battle, tape-saturated guitars and 16-bit synth arpeggios layered with epic power metal boss battle, fast double kick, heavy distorted riffs, orchestral brass, shred guitar solo, giant kraken rises from the depths, tentacles smashing, epic and terrifying, huge low brass, 128 BPM, D minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```


---

## Fase 2: el resto de los mundos y pantallas

### 19. Faro - Calma - Mapa y pantallas

Archivo: `calma-taller.mp3` · bucle · Mapa de niveles, Arsenal, Colección, Investigación, Mercado, Logros, Bestiario

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, cozy indie game shop music, marimba, pizzicato strings, music box, light woodblock, soft accordion pads, calm, curious, light and cozy, browsing and planning, workshop of a lighthouse keeper, low energy so it does not tire, 72 BPM, D major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 20. Faro - Puerto - Mapa y pantallas

Archivo: `puerto-taller.mp3` · bucle · Mapa de niveles, Arsenal, Colección, Investigación, Mercado, Logros, Bestiario

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, relaxed lo-fi chillhop, soft swung drums, marimba chords, jazzy electric piano, deep warm bass, light shaker, calm, curious, light and cozy, browsing and planning, workshop of a lighthouse keeper, low energy so it does not tire, 72 BPM, D major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 21. Faro - Tormenta - Mapa y pantallas

Archivo: `tormenta-taller.mp3` · bucle · Mapa de niveles, Arsenal, Colección, Investigación, Mercado, Logros, Bestiario

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, acoustic soft rock, fingerpicked acoustic guitar, light clean electric guitar, soft bass, rim-click drums, calm, curious, light and cozy, browsing and planning, workshop of a lighthouse keeper, low energy so it does not tire, 72 BPM, D major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 22. Faro - Calma - Arrecife Rojo

Archivo: `calma-arrecife.mp3` · bucle · Mundo 2

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, playful indie, marimba runs, pizzicato strings, bongos, woodblocks, bright flute, colorful coral reef, playful but tense, clicking crabs, warm tropical water, 90 BPM, E dorian, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 23. Faro - Puerto - Arrecife Rojo

Archivo: `puerto-arrecife.mp3` · bucle · Mundo 2

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, afrobeat and dembow groove, log drums, marimba, steel pan, plucked synth, shakers, colorful coral reef, playful but tense, clicking crabs, warm tropical water, 90 BPM, E dorian, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 24. Faro - Tormenta - Arrecife Rojo

Archivo: `tormenta-arrecife.mp3` · bucle · Mundo 2

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, funky rock, palm-muted guitar riff, slap bass, groovy drums, wah guitar fills, colorful coral reef, playful but tense, clicking crabs, warm tropical water, 90 BPM, E dorian, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 25. Faro - Calma - Mar Helado

Archivo: `calma-helado.mp3` · bucle · Mundo 3

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, icy indie, celesta, glass bells, music box, airy strings, soft frame drum, frozen sea, crystalline and cold, sparse and beautiful, icy wind, sense of danger under the ice, 80 BPM, F# minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 26. Faro - Puerto - Mar Helado

Archivo: `puerto-helado.mp3` · bucle · Mundo 3

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, icy lo-fi trap beat, soft 808s, crystalline bell melody, glassy pads, slow hi-hat rolls, wind, frozen sea, crystalline and cold, sparse and beautiful, icy wind, sense of danger under the ice, 80 BPM, F# minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 27. Faro - Tormenta - Mar Helado

Archivo: `tormenta-helado.mp3` · bucle · Mundo 3

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, post-rock, shimmering reverb guitars, tremolo picking, deep bass, tom-heavy drums, frozen sea, crystalline and cold, sparse and beautiful, icy wind, sense of danger under the ice, 80 BPM, F# minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 28. Faro - Calma - Volcán Submarino

Archivo: `calma-volcan.mp3` · bucle · Mundo 4

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, intense indie cinematic, taiko and tribal drums, low cellos, ostinato strings, dark flute, underwater volcano, hot and heavy, rumbling lava, tribal and intense, 96 BPM, D phrygian, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 29. Faro - Puerto - Volcán Submarino

Archivo: `puerto-volcan.mp3` · bucle · Mundo 4

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, heavy dark dembow and trap, distorted 808, tribal percussion, ominous marimba, rumbling sub, underwater volcano, hot and heavy, rumbling lava, tribal and intense, 96 BPM, D phrygian, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 30. Faro - Tormenta - Volcán Submarino

Archivo: `tormenta-volcan.mp3` · bucle · Mundo 4

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, heavy rock, chugging drop-tuned guitar riff, pounding drums, rumbling bass, fiery lead, underwater volcano, hot and heavy, rumbling lava, tribal and intense, 96 BPM, D phrygian, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 31. Faro - Calma - El Abismo

Archivo: `calma-abismo.mp3` · bucle · Mundo 5

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, dark ambient indie, deep drones, slow harp, eerie whale-like synth, soft heartbeat drum, deep dark abyss, mysterious and eerie, huge creatures in the dark, slow pulse, bioluminescent glimmers, 70 BPM, B minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 32. Faro - Puerto - El Abismo

Archivo: `puerto-abismo.mp3` · bucle · Mundo 5

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, dark slow trap, deep sub bass, half-time drums, eerie bell melody, underwater filtered pads, deep dark abyss, mysterious and eerie, huge creatures in the dark, slow pulse, bioluminescent glimmers, 70 BPM, B minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 33. Faro - Tormenta - El Abismo

Archivo: `tormenta-abismo.mp3` · bucle · Mundo 5

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, doom post-rock, slow heavy guitars with reverb, deep bass, half-time drums, haunting clean lead, deep dark abyss, mysterious and eerie, huge creatures in the dark, slow pulse, bioluminescent glimmers, 70 BPM, B minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```


---

## Fase 3: los demás jefes

### 34. Faro - Calma - Rey Cangrejo

Archivo: `calma-cangrejo.mp3` · bucle de jefe · Jefe del mundo 2

Style:
```
lo-fi retro epic boss music, warm tape saturation, 16-bit synth arpeggios layered with epic indie orchestral boss, metallic percussion, anvils, staccato strings, fast marimba, brass, giant armored crab king, clacking claws, metallic, relentless and stubborn, 136 BPM, E minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 35. Faro - Puerto - Rey Cangrejo

Archivo: `puerto-cangrejo.mp3` · bucle de jefe · Jefe del mundo 2

Style:
```
lo-fi retro hard urban boss beat, crunchy cassette drums, aggressive 16-bit synth lead layered with aggressive drill beat, sliding 808s, metallic clap percussion, dark marimba, brass stabs, giant armored crab king, clacking claws, metallic, relentless and stubborn, 136 BPM, E minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 36. Faro - Tormenta - Rey Cangrejo

Archivo: `tormenta-cangrejo.mp3` · bucle de jefe · Jefe del mundo 2

Style:
```
lo-fi retro power rock boss battle, tape-saturated guitars and 16-bit synth arpeggios layered with thrash metal boss battle, palm-muted chugging riffs, metallic snare, double kick, orchestral stabs, giant armored crab king, clacking claws, metallic, relentless and stubborn, 136 BPM, E minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 37. Faro - Calma - Serpiente de Hielo

Archivo: `calma-serpiente.mp3` · bucle de jefe · Jefe del mundo 3

Style:
```
lo-fi retro epic boss music, warm tape saturation, 16-bit synth arpeggios layered with epic icy indie orchestral boss, glass bells, choir pads without words, fast strings, timpani, giant ice serpent, freezing breath, cold and majestic, sweeping and dangerous, 124 BPM, F# minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 38. Faro - Puerto - Serpiente de Hielo

Archivo: `puerto-serpiente.mp3` · bucle de jefe · Jefe del mundo 3

Style:
```
lo-fi retro hard urban boss beat, crunchy cassette drums, aggressive 16-bit synth lead layered with icy epic trap, cold bell melody, heavy 808s, choir pad without words, fast hi-hats, giant ice serpent, freezing breath, cold and majestic, sweeping and dangerous, 124 BPM, F# minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 39. Faro - Tormenta - Serpiente de Hielo

Archivo: `tormenta-serpiente.mp3` · bucle de jefe · Jefe del mundo 3

Style:
```
lo-fi retro power rock boss battle, tape-saturated guitars and 16-bit synth arpeggios layered with symphonic metal boss battle, icy keyboards, fast tremolo guitars, double kick, wordless choir pads, giant ice serpent, freezing breath, cold and majestic, sweeping and dangerous, 124 BPM, F# minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 40. Faro - Calma - Titán de Magma

Archivo: `calma-titan.mp3` · bucle de jefe · Jefe del mundo 4

Style:
```
lo-fi retro epic boss music, warm tape saturation, 16-bit synth arpeggios layered with epic indie orchestral boss, huge taiko drums, low brass, crushing timpani, heavy strings, colossal magma titan, slow crushing steps, lava, overwhelming weight, 100 BPM, C minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 41. Faro - Puerto - Titán de Magma

Archivo: `puerto-titan.mp3` · bucle de jefe · Jefe del mundo 4

Style:
```
lo-fi retro hard urban boss beat, crunchy cassette drums, aggressive 16-bit synth lead layered with heavy industrial trap, distorted 808, crushing claps, tribal percussion, ominous brass, colossal magma titan, slow crushing steps, lava, overwhelming weight, 100 BPM, C minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 42. Faro - Tormenta - Titán de Magma

Archivo: `tormenta-titan.mp3` · bucle de jefe · Jefe del mundo 4

Style:
```
lo-fi retro power rock boss battle, tape-saturated guitars and 16-bit synth arpeggios layered with heavy groove metal boss battle, slow crushing drop-tuned riffs, pounding drums, lava-hot guitar solo, colossal magma titan, slow crushing steps, lava, overwhelming weight, 100 BPM, C minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 43. Faro - Calma - Leviatán

Archivo: `calma-leviatan.mp3` · bucle de jefe · Jefe del mundo 5

Style:
```
lo-fi retro epic boss music, warm tape saturation, 16-bit synth arpeggios layered with epic dark indie orchestral final boss, deep choir pads without words, organ, taiko, low brass, slow build to huge climax, the leviathan of the abyss, ancient and enormous, dark and doom-laden, final boss of the campaign, 110 BPM, B minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 44. Faro - Puerto - Leviatán

Archivo: `puerto-leviatan.mp3` · bucle de jefe · Jefe del mundo 5

Style:
```
lo-fi retro hard urban boss beat, crunchy cassette drums, aggressive 16-bit synth lead layered with dark epic phonk-trap final boss, deep distorted 808, cowbell, eerie choir pad without words, half-time to double-time, the leviathan of the abyss, ancient and enormous, dark and doom-laden, final boss of the campaign, 110 BPM, B minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 45. Faro - Tormenta - Leviatán

Archivo: `tormenta-leviatan.mp3` · bucle de jefe · Jefe del mundo 5

Style:
```
lo-fi retro power rock boss battle, tape-saturated guitars and 16-bit synth arpeggios layered with epic doom metal final boss, crushing slow riffs building into fast double kick, church organ, wordless choir pads, the leviathan of the abyss, ancient and enormous, dark and doom-laden, final boss of the campaign, 110 BPM, B minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 46. Faro - Calma - Mega barco pirata

Archivo: `calma-megabarco.mp3` · bucle de jefe · Mini jefe de la Costa (oleadas 8 y 12)

Style:
```
lo-fi retro epic boss music, warm tape saturation, 16-bit synth arpeggios layered with epic indie pirate battle, fiddle and accordion, big drums, brass, cannon booms, giant pirate warship, broadsides of cannons, pirate war march, bold and loud, 132 BPM, G minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 47. Faro - Puerto - Mega barco pirata

Archivo: `puerto-megabarco.mp3` · bucle de jefe · Mini jefe de la Costa (oleadas 8 y 12)

Style:
```
lo-fi retro hard urban boss beat, crunchy cassette drums, aggressive 16-bit synth lead layered with pirate war trap, heavy 808s, marching snares, accordion hook, brass stabs, cannon booms, giant pirate warship, broadsides of cannons, pirate war march, bold and loud, 132 BPM, G minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 48. Faro - Tormenta - Mega barco pirata

Archivo: `tormenta-megabarco.mp3` · bucle de jefe · Mini jefe de la Costa (oleadas 8 y 12)

Style:
```
lo-fi retro power rock boss battle, tape-saturated guitars and 16-bit synth arpeggios layered with pirate power metal battle, galloping riffs, folk fiddle lead, double kick, cannon booms, giant pirate warship, broadsides of cannons, pirate war march, bold and loud, 132 BPM, G minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 49. Faro - Calma - Capitán pirata

Archivo: `calma-capitan.mp3` · bucle de jefe · Jefe del Asedio pirata

Style:
```
lo-fi retro epic boss music, warm tape saturation, 16-bit synth arpeggios layered with fast swashbuckling indie orchestral duel, fiddle runs, spanish guitar, castanets, brass, pirate captain duel, swashbuckling sword fight, fast and cocky, 140 BPM, A minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 50. Faro - Puerto - Capitán pirata

Archivo: `puerto-capitan.mp3` · bucle de jefe · Jefe del Asedio pirata

Style:
```
lo-fi retro hard urban boss beat, crunchy cassette drums, aggressive 16-bit synth lead layered with fast urban pirate beat, reggaeton-trap hybrid, spanish guitar riff, accordion, brass stabs, pirate captain duel, swashbuckling sword fight, fast and cocky, 140 BPM, A minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```

### 51. Faro - Tormenta - Capitán pirata

Archivo: `tormenta-capitan.mp3` · bucle de jefe · Jefe del Asedio pirata

Style:
```
lo-fi retro power rock boss battle, tape-saturated guitars and 16-bit synth arpeggios layered with fast speed metal pirate duel, galloping riffs, spanish guitar break, double kick, pirate captain duel, swashbuckling sword fight, fast and cocky, 140 BPM, A minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, epic boss battle game music, loopable, no vocals
```
Lyrics:
```
[Instrumental]
[Ominous Intro - the boss rises]
[Battle Theme]
[Breakdown]
[Battle Theme - more intense]
[Climax]
[Outro - ends on the same chord as the intro, no fade out]
```


---

## Fase 4: modos de juego

### 52. Faro - Calma - Modo Costa

Archivo: `calma-costa.mp3` · bucle · Modo Costa

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, epic indie battle march, snare drum march, low brass, strings ostinato, tin whistle melody, defending a stone sea wall from pirates and monsters, war drums, determination, building tension wave after wave, 104 BPM, G minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 53. Faro - Puerto - Modo Costa

Archivo: `puerto-costa.mp3` · bucle · Modo Costa

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, aggressive urban battle beat, trap drums with marching snare, brass stabs, steel pan hook, heavy sub, defending a stone sea wall from pirates and monsters, war drums, determination, building tension wave after wave, 104 BPM, G minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 54. Faro - Tormenta - Modo Costa

Archivo: `tormenta-costa.mp3` · bucle · Modo Costa

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, power rock battle march, galloping guitar riffs, double kick drums, orchestral hits, defending a stone sea wall from pirates and monsters, war drums, determination, building tension wave after wave, 104 BPM, G minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 55. Faro - Calma - Asedio pirata

Archivo: `calma-asedio.mp3` · bucle · Asedio pirata

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, swashbuckling indie sea shanty instrumental, fiddle, accordion, stomping drums, pizzicato strings, pirate ships attack the bay, swashbuckling, cannons, chaotic and fun, 110 BPM, A minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 56. Faro - Puerto - Asedio pirata

Archivo: `puerto-asedio.mp3` · bucle · Asedio pirata

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, pirate dembow, fast urban drums, accordion and fiddle hook, brass stabs, cannon booms, pirate ships attack the bay, swashbuckling, cannons, chaotic and fun, 110 BPM, A minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 57. Faro - Tormenta - Asedio pirata

Archivo: `tormenta-asedio.mp3` · bucle · Asedio pirata

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, pirate power rock, folk fiddle and distorted guitars, fast drums, gang-shout feel without words, pirate ships attack the bay, swashbuckling, cannons, chaotic and fun, 110 BPM, A minor, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 58. Faro - Calma - Travesía

Archivo: `calma-travesia.mp3` · bucle · Travesía

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, sailing indie adventure, strummed guitar, flute melody, rolling toms, uplifting strings, sailing to a far island, open sea, wind in the sails, adventure and momentum, 92 BPM, E major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 59. Faro - Puerto - Travesía

Archivo: `puerto-travesia.mp3` · bucle · Travesía

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, upbeat tropical house groove, four-on-the-floor kick, steel pan, nylon guitar, plucked synth, sailing to a far island, open sea, wind in the sails, adventure and momentum, 92 BPM, E major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 60. Faro - Tormenta - Travesía

Archivo: `tormenta-travesia.mp3` · bucle · Travesía

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, driving soft rock, open-chord guitars, steady eighth-note bass, uplifting lead guitar, sailing to a far island, open sea, wind in the sails, adventure and momentum, 92 BPM, E major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 61. Faro - Calma - Escolta

Archivo: `calma-escolta.mp3` · bucle · Escolta

Style:
```
lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums, steady indie theme, marimba ostinato, horns melody, light snare, warm strings, protecting supply ships arriving to the island, watchful, steady, hopeful with a hint of danger, 88 BPM, B flat major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 62. Faro - Puerto - Escolta

Archivo: `puerto-escolta.mp3` · bucle · Escolta

Style:
```
lo-fi retro urban beat, dusty cassette drums, retro synth melody, steady afrobeat groove, log drums, marimba, horn melody, warm bass, shakers, protecting supply ships arriving to the island, watchful, steady, hopeful with a hint of danger, 88 BPM, B flat major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```

### 63. Faro - Tormenta - Escolta

Archivo: `tormenta-escolta.mp3` · bucle · Escolta

Style:
```
lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar, mid-tempo rock, palm-muted guitar, steady drums, melodic lead guitar, organ pads, protecting supply ships arriving to the island, watchful, steady, hopeful with a hint of danger, 88 BPM, B flat major, nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy, instrumental, seamless loopable game music, consistent energy, no vocals
```
Lyrics:
```
[Instrumental]
[Intro]
[Main Theme]
[Variation]
[Bridge]
[Main Theme]
[Outro - ends on the same chord as the intro, no fade out]
```


---

## Sonidos (efectos)

Los efectos **no se hacen en Suno**: es para música y no da sonidos cortos y precisos. Hoy el juego tiene unos 45 efectos hechos por código, y funcionan bien. Si después los quieres mejorar, se hacen con un generador de efectos de sonido (por ejemplo ElevenLabs), por grupos:

- **Interfaz:** toque de botón, comprar, no alcanza, moneda, carta/bendición, logro, nuevo elemento.
- **Faro y jugador:** disparo del haz, crítico, toque en el mar, toque fallido, Destello, reparar, revivir, golpe al faro, faro caído.
- **Torretas y armas:** arpón, red, cañón, ballesta, mortero, luz de costa, andanada, buque aliado.
- **Criaturas:** mordida, descarga de anguila, carga, golpe, veneno, curación, fuego, hielo, erupción, grieta, criatura de élite, criatura nueva.
- **Oleadas:** empieza la oleada, aviso de peligro, combo, nuevo récord.
- **Jefes:** aparece el jefe, jefe derrotado, sonidos de cada jefe épico (sube, ruge, golpea, pieza rota, muere), mega barco (cuerno, giro, disparo, arma rota, huye, se hunde).

Cuando terminemos la música, te armo esa lista con un prompt por efecto.
