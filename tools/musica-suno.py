import json
import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','docs')+'/'
FAM = {
 'calma': dict(name='Calma', sub='lo-fi indie suave', desc='Lo-fi retro tranquilo y acogedor: teclados cálidos en cinta, melodías de 16 bits suaves, kalimba, arpa y mar de fondo.'),
 'puerto': dict(name='Puerto', sub='lo-fi urbano marino', desc='Lo-fi retro con ritmos urbanos (boom bap, chill trap, reggaetón y dembow lentos) y sabor a mar: steel pan, marimba, guitarra de nylon, bajo profundo, olas y gaviotas.'),
 'tormenta': dict(name='Tormenta', sub='lo-fi rock suave y power', desc='Lo-fi retro con guitarras: rock suave (guitarras limpias saturadas en cinta) en menús y mares tranquilos; rock power retro (guitarras con fuerza y sintes de 16 bits) en jefes y batallas.'),
}
# tipo: loop | stinger | boss | pause
S = [
 # id, grupo, nombre, tipo, bpm, tono, mood(en), dict por familia, rock 'soft'|'mid'|'power', dónde suena
 ('menu','Interfaz','Menú principal','loop',78,'A minor','hopeful and a little mysterious, a lighthouse glowing on a stormy night sea, inviting, main theme of the game with a memorable rising melody',
  {'calma':'cozy indie game main theme, celtic harp, kalimba, felt piano melody, warm strings, soft hand percussion, distant waves',
   'puerto':'chill lo-fi hip hop beat, dusty drums, steel pan melody, nylon guitar, warm sub bass, vinyl crackle, ocean waves and distant seagulls',
   'tormenta':'soft rock instrumental, clean electric guitar arpeggios with chorus, warm bass, brushed drums, memorable lead guitar melody, gentle strings'},'soft','Menú principal y pantalla de carga'),
 ('taller','Interfaz','Mapa y pantallas','loop',72,'D major','calm, curious, light and cozy, browsing and planning, workshop of a lighthouse keeper, low energy so it does not tire',
  {'calma':'cozy indie game shop music, marimba, pizzicato strings, music box, light woodblock, soft accordion pads',
   'puerto':'relaxed lo-fi chillhop, soft swung drums, marimba chords, jazzy electric piano, deep warm bass, light shaker',
   'tormenta':'acoustic soft rock, fingerpicked acoustic guitar, light clean electric guitar, soft bass, rim-click drums'},'soft','Mapa de niveles, Arsenal, Colección, Investigación, Mercado, Logros, Bestiario'),
 ('pausa','Interfaz','Pausa','pause',60,'F major','suspended, breathing, time stopped, very soft and minimal, no drums',
  {'calma':'minimal ambient indie, slow felt piano notes, soft harp, airy pads, gentle sea ambience',
   'puerto':'minimal lo-fi ambient, soft electric piano chords, filtered pads, no drums, faint ocean waves',
   'tormenta':'ambient clean guitar with long reverb and volume swells, soft bass notes, no drums'},'soft','Menú de pausa (suena bajito encima de la partida)'),
 ('victoria','Interfaz','Victoria','stinger',100,'C major','triumphant short fanfare, the storm clears and the lighthouse wins, joyful and bright',
  {'calma':'short indie victory fanfare, bright strings, glockenspiel, harp glissando, warm brass swell',
   'puerto':'short celebratory urban fanfare, punchy dembow drums, steel pan hook, brass stabs, festive',
   'tormenta':'short power rock victory anthem, big distorted guitar chords, cymbal crashes, heroic lead guitar'},'power','Pantalla de ganar (nivel, modo o récord)'),
 ('derrota','Interfaz','Derrota','stinger',66,'D minor','short sad defeat theme, the light goes out, melancholic but encouraging to try again',
  {'calma':'short sad indie piano and cello phrase, soft harp, fading waves',
   'puerto':'short melancholic lo-fi phrase, detuned electric piano, slow sub bass, soft rain',
   'tormenta':'short slow rock ballad phrase, clean guitar and soft distorted guitar swell, slow drums'},'soft','Pantalla de perder'),
 ('bahia','Mundo','Bahía Tranquila','loop',86,'D major','adventurous but friendly, first waves of sea monsters, hopeful, gentle tension, seagulls and calm bay',
  {'calma':'upbeat indie adventure, kalimba and marimba riff, plucked strings, light toms, flute melody',
   'puerto':'tropical urban beat, soft reggaeton rhythm, steel pan riff, marimba, nylon guitar, round bass',
   'tormenta':'upbeat soft rock, clean crunchy guitar riff, driving bass, steady drums, catchy lead guitar'},'soft','Mundo 1 en campaña, Infinito, Pruebas y Aguante'),
 ('arrecife','Mundo','Arrecife Rojo','loop',90,'E dorian','colorful coral reef, playful but tense, clicking crabs, warm tropical water',
  {'calma':'playful indie, marimba runs, pizzicato strings, bongos, woodblocks, bright flute',
   'puerto':'afrobeat and dembow groove, log drums, marimba, steel pan, plucked synth, shakers',
   'tormenta':'funky rock, palm-muted guitar riff, slap bass, groovy drums, wah guitar fills'},'mid','Mundo 2'),
 ('helado','Mundo','Mar Helado','loop',80,'F# minor','frozen sea, crystalline and cold, sparse and beautiful, icy wind, sense of danger under the ice',
  {'calma':'icy indie, celesta, glass bells, music box, airy strings, soft frame drum',
   'puerto':'icy lo-fi trap beat, soft 808s, crystalline bell melody, glassy pads, slow hi-hat rolls, wind',
   'tormenta':'post-rock, shimmering reverb guitars, tremolo picking, deep bass, tom-heavy drums'},'soft','Mundo 3'),
 ('volcan','Mundo','Volcán Submarino','loop',96,'D phrygian','underwater volcano, hot and heavy, rumbling lava, tribal and intense',
  {'calma':'intense indie cinematic, taiko and tribal drums, low cellos, ostinato strings, dark flute',
   'puerto':'heavy dark dembow and trap, distorted 808, tribal percussion, ominous marimba, rumbling sub',
   'tormenta':'heavy rock, chugging drop-tuned guitar riff, pounding drums, rumbling bass, fiery lead'},'power','Mundo 4'),
 ('abismo','Mundo','El Abismo','loop',70,'B minor','deep dark abyss, mysterious and eerie, huge creatures in the dark, slow pulse, bioluminescent glimmers',
  {'calma':'dark ambient indie, deep drones, slow harp, eerie whale-like synth, soft heartbeat drum',
   'puerto':'dark slow trap, deep sub bass, half-time drums, eerie bell melody, underwater filtered pads',
   'tormenta':'doom post-rock, slow heavy guitars with reverb, deep bass, half-time drums, haunting clean lead'},'soft','Mundo 5'),
 ('costa','Modo','Modo Costa','loop',104,'G minor','defending a stone sea wall from pirates and monsters, war drums, determination, building tension wave after wave',
  {'calma':'epic indie battle march, snare drum march, low brass, strings ostinato, tin whistle melody',
   'puerto':'aggressive urban battle beat, trap drums with marching snare, brass stabs, steel pan hook, heavy sub',
   'tormenta':'power rock battle march, galloping guitar riffs, double kick drums, orchestral hits'},'power','Modo Costa'),
 ('asedio','Modo','Asedio pirata','loop',110,'A minor','pirate ships attack the bay, swashbuckling, cannons, chaotic and fun',
  {'calma':'swashbuckling indie sea shanty instrumental, fiddle, accordion, stomping drums, pizzicato strings',
   'puerto':'pirate dembow, fast urban drums, accordion and fiddle hook, brass stabs, cannon booms',
   'tormenta':'pirate power rock, folk fiddle and distorted guitars, fast drums, gang-shout feel without words'},'power','Asedio pirata'),
 ('travesia','Modo','Travesía','loop',92,'E major','sailing to a far island, open sea, wind in the sails, adventure and momentum',
  {'calma':'sailing indie adventure, strummed guitar, flute melody, rolling toms, uplifting strings',
   'puerto':'upbeat tropical house groove, four-on-the-floor kick, steel pan, nylon guitar, plucked synth',
   'tormenta':'driving soft rock, open-chord guitars, steady eighth-note bass, uplifting lead guitar'},'mid','Travesía'),
 ('escolta','Modo','Escolta','loop',88,'B flat major','protecting supply ships arriving to the island, watchful, steady, hopeful with a hint of danger',
  {'calma':'steady indie theme, marimba ostinato, horns melody, light snare, warm strings',
   'puerto':'steady afrobeat groove, log drums, marimba, horn melody, warm bass, shakers',
   'tormenta':'mid-tempo rock, palm-muted guitar, steady drums, melodic lead guitar, organ pads'},'mid','Escolta'),
 ('kraken','Jefe','Kraken','boss',128,'D minor','giant kraken rises from the depths, tentacles smashing, epic and terrifying, huge low brass',
  {'calma':'epic indie orchestral boss battle, taiko drums, low brass, fast staccato strings, cello ostinato, dramatic harp runs',
   'puerto':'epic dark trap boss beat, heavy 808s, fast hi-hats, cinematic low brass stabs, deep distorted sub',
   'tormenta':'epic power metal boss battle, fast double kick, heavy distorted riffs, orchestral brass, shred guitar solo'},'power','Jefe del mundo 1 (nivel 10, Costa e Infinito)'),
 ('cangrejo','Jefe','Rey Cangrejo','boss',136,'E minor','giant armored crab king, clacking claws, metallic, relentless and stubborn',
  {'calma':'epic indie orchestral boss, metallic percussion, anvils, staccato strings, fast marimba, brass',
   'puerto':'aggressive drill beat, sliding 808s, metallic clap percussion, dark marimba, brass stabs',
   'tormenta':'thrash metal boss battle, palm-muted chugging riffs, metallic snare, double kick, orchestral stabs'},'power','Jefe del mundo 2'),
 ('serpiente','Jefe','Serpiente de Hielo','boss',124,'F# minor','giant ice serpent, freezing breath, cold and majestic, sweeping and dangerous',
  {'calma':'epic icy indie orchestral boss, glass bells, choir pads without words, fast strings, timpani',
   'puerto':'icy epic trap, cold bell melody, heavy 808s, choir pad without words, fast hi-hats',
   'tormenta':'symphonic metal boss battle, icy keyboards, fast tremolo guitars, double kick, wordless choir pads'},'power','Jefe del mundo 3'),
 ('titan','Jefe','Titán de Magma','boss',100,'C minor','colossal magma titan, slow crushing steps, lava, overwhelming weight',
  {'calma':'epic indie orchestral boss, huge taiko drums, low brass, crushing timpani, heavy strings',
   'puerto':'heavy industrial trap, distorted 808, crushing claps, tribal percussion, ominous brass',
   'tormenta':'heavy groove metal boss battle, slow crushing drop-tuned riffs, pounding drums, lava-hot guitar solo'},'power','Jefe del mundo 4'),
 ('leviatan','Jefe','Leviatán','boss',110,'B minor','the leviathan of the abyss, ancient and enormous, dark and doom-laden, final boss of the campaign',
  {'calma':'epic dark indie orchestral final boss, deep choir pads without words, organ, taiko, low brass, slow build to huge climax',
   'puerto':'dark epic phonk-trap final boss, deep distorted 808, cowbell, eerie choir pad without words, half-time to double-time',
   'tormenta':'epic doom metal final boss, crushing slow riffs building into fast double kick, church organ, wordless choir pads'},'power','Jefe del mundo 5'),
 ('megabarco','Jefe','Mega barco pirata','boss',132,'G minor','giant pirate warship, broadsides of cannons, pirate war march, bold and loud',
  {'calma':'epic indie pirate battle, fiddle and accordion, big drums, brass, cannon booms',
   'puerto':'pirate war trap, heavy 808s, marching snares, accordion hook, brass stabs, cannon booms',
   'tormenta':'pirate power metal battle, galloping riffs, folk fiddle lead, double kick, cannon booms'},'power','Mini jefe de la Costa (oleadas 8 y 12)'),
 ('capitan','Jefe','Capitán pirata','boss',140,'A minor','pirate captain duel, swashbuckling sword fight, fast and cocky',
  {'calma':'fast swashbuckling indie orchestral duel, fiddle runs, spanish guitar, castanets, brass',
   'puerto':'fast urban pirate beat, reggaeton-trap hybrid, spanish guitar riff, accordion, brass stabs',
   'tormenta':'fast speed metal pirate duel, galloping riffs, spanish guitar break, double kick'},'power','Jefe del Asedio pirata'),
]
LOFI = {
 'calma': {'n':'lo-fi retro chill game music, warm tape-saturated keys, soft 16-bit synth melody, dusty mellow drums', 'b':'lo-fi retro epic boss music, warm tape saturation, 16-bit synth arpeggios layered with'},
 'puerto':{'n':'lo-fi retro urban beat, dusty cassette drums, retro synth melody', 'b':'lo-fi retro hard urban boss beat, crunchy cassette drums, aggressive 16-bit synth lead layered with'},
 'tormenta':{'n':'lo-fi retro rock, tape-saturated guitars, retro 16-bit synth lead layered with guitar', 'b':'lo-fi retro power rock boss battle, tape-saturated guitars and 16-bit synth arpeggios layered with'},
}
QUAL = 'nostalgic retro video game feel, subtle vinyl crackle and tape hiss, high quality professional mix, warm, clear and punchy, not muddy'
ROCK = {'soft':'lo-fi rock suave','mid':'lo-fi rock melódico','power':'lo-fi rock power'}
LYR = {
 'loop':'[Instrumental]\n[Intro]\n[Main Theme]\n[Variation]\n[Bridge]\n[Main Theme]\n[Outro - ends on the same chord as the intro, no fade out]',
 'pause':'[Instrumental]\n[Ambient Intro]\n[Soft Theme]\n[Ambient]\n[Soft Theme]\n[End - no fade out]',
 'stinger':'[Instrumental]\n[Short Intro]\n[Fanfare]\n[Final Chord]\n[End]',
 'boss':'[Instrumental]\n[Ominous Intro - the boss rises]\n[Battle Theme]\n[Breakdown]\n[Battle Theme - more intense]\n[Climax]\n[Outro - ends on the same chord as the intro, no fade out]',
}
TAIL = {
 'loop':'instrumental, seamless loopable game music, consistent energy, no vocals',
 'pause':'instrumental, very soft, loopable, no vocals',
 'stinger':'instrumental, short 20 second jingle, clear ending, no vocals',
 'boss':'instrumental, epic boss battle game music, loopable, no vocals',
}
EXCLUDE = 'vocals, singing, lyrics, rap verses, spoken word, fade out, harsh noise, muffled low quality, modern EDM drop'
ORDER_PHASE = [
 ('Fase 1: lo que más se escucha', ['menu','bahia','victoria','derrota','pausa','kraken']),
 ('Fase 2: el resto de los mundos y pantallas', ['taller','arrecife','helado','volcan','abismo']),
 ('Fase 3: los demás jefes', ['cangrejo','serpiente','titan','leviatan','megabarco','capitan']),
 ('Fase 4: modos de juego', ['costa','asedio','travesia','escolta']),
]
by = {s[0]:s for s in S}
items=[]; n=0
for ph, ids in ORDER_PHASE:
  for sid in ids:
    s=by[sid]
    for f in FAM:
      n+=1
      sid_,grp,name,typ,bpm,key,mood,fs,rock,where=s
      pre=LOFI[f]['b' if typ=='boss' else 'n']
      style=f"{pre}{' ' if pre.endswith('with') else ', '}{fs[f]}, {mood}, {bpm} BPM, {key}, {QUAL}, {TAIL[typ]}"
      items.append(dict(orden=n, fase=ph, archivo=f"{f}-{sid}.mp3", familia=f, pista=sid, titulo=f"Faro - {FAM[f]['name']} - {name}", grupo=grp, tipo=typ, donde=where,
        style=style, exclude=EXCLUDE, lyrics=LYR[typ], instrumental=True))
assert len(items)==63
json.dump(dict(juego='Faro en la Tormenta', total=len(items), instrucciones='Para cada elemento: modo Custom, Instrumental activado, pegar "style" en Style of Music, "exclude" en Exclude Styles, "lyrics" en Lyrics, "titulo" como título. Generar, escuchar las 2 versiones, descargar la mejor como MP3 y guardarla con el nombre de "archivo".', pistas=items), open(OUT+'musica-suno.json','w'), ensure_ascii=False, indent=1)

T={'loop':'bucle','pause':'bucle suave','stinger':'jingle corto','boss':'bucle de jefe'}
md=[]
w=md.append
w('# Faro en la Tormenta: música lo-fi retro para Suno\n')
w('Todo lo necesario para generar la música del juego en Suno. **Toda la banda sonora es lo-fi retro** (cinta, vinilo suave, sintes de 16 bits) con mezcla limpia y profesional, en 3 ánimos. Aquí está el inventario de lo que hace falta y la lista de prompts en el orden en que conviene hacerlos. La misma lista está en [`musica-suno.json`](musica-suno.json) para que el bot la lea.\n')
w('## Cómo va a funcionar en el juego\n')
w('- En **Ajustes** aparece un selector de música con 3 ánimos, más la música actual (hecha por código) como cuarta opción mientras llegan las pistas:')
for f,v in FAM.items(): w(f"  - **{v['name']}** ({v['sub']}): {v['desc']}")
w('- Cada ánimo tiene **las mismas 21 pistas**. Al cambiarlo, cambian todas a la vez.')
w('- Cada mundo, cada modo y cada jefe tiene su propia pista. Las pantallas de ganar, perder y pausa también.')
w('- Las 3 versiones de una misma pista comparten **tempo y tono**, así suenan a la misma banda sonora tocada de 3 maneras distintas.')
w('- Yo recorto las pistas para que se repitan sin cortes, las comprimo y las cargo solo cuando se necesitan (si las meto todas dentro del juego, pesaría cientos de MB).\n')
w('## Inventario (21 pistas × 3 ánimos = 63)\n')
w('| # | Pista | Tipo | Dónde suena | Tempo y tono | Rock |')
w('|---|---|---|---|---|---|')
for i,s in enumerate(S,1):
  w(f"| {i} | **{s[2]}** (`{s[0]}`) | {T[s[3]]} | {s[9]} | {s[4]} BPM, {s[5]} | {ROCK[s[8]]} |")
w('\nNo llevan pista propia (usan la de su mundo): Infinito, Aguante, Pruebas del faro y Desafío diario. El tutorial usa la del Menú.\n')
w('## Cómo generar cada una en Suno\n')
w('1. Modo **Custom**, con **Instrumental** activado.')
w('2. **Style of Music:** pega el texto de *Style*.')
w('3. **Exclude Styles** (si tu versión lo tiene): `' + EXCLUDE + '`.')
w('4. **Lyrics:** pega el bloque de *Lyrics* (son solo marcas de estructura, no tiene letra).')
w('5. **Título:** el que indica cada pista.')
w('6. Escucha las 2 versiones y descarga **la mejor en MP3**, con el **nombre exacto del archivo** (por ejemplo `calma-menu.mp3`).')
w('7. Cuando termines una fase, mándame los MP3 en un zip. Puedes mandar también la segunda versión con `-b` al final (por ejemplo `calma-menu-b.mp3`) si dudas entre las dos.\n')
w('**Qué revisar al escuchar:** que suene lo-fi retro pero nítido (no apagado ni con ruido fuerte), que no tenga voces, que no se desvanezca al final y que la energía se mantenga pareja. Los jingles de ganar y perder pueden salir largos: yo corto los primeros 15-20 segundos. Si a una pista le sale voz, regenérala.\n')
w('**Orden recomendado:** haz primero la Fase 1 completa (18 pistas) y mándamela. Así la pongo en el juego, la pruebas en el celular y corregimos el estilo antes de generar las otras 45.\n')
cur=None
for it in items:
  if it['fase']!=cur:
    cur=it['fase']; w(f"\n---\n\n## {cur}\n")
  w(f"### {it['orden']}. {it['titulo']}\n")
  w(f"Archivo: `{it['archivo']}` · {T[it['tipo']]} · {it['donde']}\n")
  w('Style:\n```\n'+it['style']+'\n```')
  w('Lyrics:\n```\n'+it['lyrics']+'\n```\n')
w('\n---\n\n## Sonidos (efectos)\n')
w('Los efectos **no se hacen en Suno**: es para música y no da sonidos cortos y precisos. Hoy el juego tiene unos 45 efectos hechos por código, y funcionan bien. Si después los quieres mejorar, se hacen con un generador de efectos de sonido (por ejemplo ElevenLabs), por grupos:\n')
for g,l in [
 ('Interfaz','toque de botón, comprar, no alcanza, moneda, carta/bendición, logro, nuevo elemento'),
 ('Faro y jugador','disparo del haz, crítico, toque en el mar, toque fallido, Destello, reparar, revivir, golpe al faro, faro caído'),
 ('Torretas y armas','arpón, red, cañón, ballesta, mortero, luz de costa, andanada, buque aliado'),
 ('Criaturas','mordida, descarga de anguila, carga, golpe, veneno, curación, fuego, hielo, erupción, grieta, criatura de élite, criatura nueva'),
 ('Oleadas','empieza la oleada, aviso de peligro, combo, nuevo récord'),
 ('Jefes','aparece el jefe, jefe derrotado, sonidos de cada jefe épico (sube, ruge, golpea, pieza rota, muere), mega barco (cuerno, giro, disparo, arma rota, huye, se hunde)'),
]: w(f"- **{g}:** {l}.")
w('\nCuando terminemos la música, te armo esa lista con un prompt por efecto.')
open(OUT+'musica-suno.md','w').write('\n'.join(md)+'\n')
print(len(items), max(len(i['style']) for i in items))
