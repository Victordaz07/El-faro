# Arte para ChatGPT: clips de animación del combate (dic 2026)

**Nada de esto hace falta para que el juego funcione.** Las animaciones de la rama `combate-visual` se arman por código
sobre las hojas que ya existen. Estos clips harían que el ataque, el golpe y la muerte se vean todavía mejor, porque el
cuerpo de la criatura se movería de verdad (como ya pasa con la anguila desde el 22 dic).

## Ya llegó el piloto (22 dic)
Cangrejo, tiburón, medusa y dragón de algas ya tienen sus cuatro clips (Bestiario 01, rama `bestiario-piloto`; ver
`docs/combate-visual.md`). Si Victor aprueba cómo se ven, lo que sigue es pedir las demás criaturas de la tabla con el mismo
método. **Ojo con el encuadre:** el cuadro de la hoja se mide en la pose de reposo; si un clip estira mucho el cuerpo (la
medusa al atacar, el cangrejo al saltar) hay que hornear esa especie con más margen (`half`).

## Qué pedir

Hoy los 21 modelos del bestiario v3 traen solo `Idle`, y 9 traen además un `Attack` muy suave (a tamaño de juego no se
nota). Se piden **cuatro clips por modelo**, con el mismo esqueleto, escala, orientación y nombres de huesos:

| Clip | Duración | Qué tiene que verse |
|---|---|---|
| `Swim` | 1.0 s, en bucle | El andar de la especie, exagerado y claro (ver la tabla de abajo) |
| `Attack` | 0.8 s | 0-0.45 s anticipación marcada (se echa atrás, abre pinzas o boca), 0.45-0.6 s golpe rápido, luego vuelve |
| `Hit` | 0.3 s | Recibe un golpe de frente: se dobla hacia atrás y vuelve |
| `Death` | 1.0 s | La muerte de la especie (ver la tabla); termina quieta en la última pose |

## Prompt general (pegar una vez, luego una línea por criatura)

```
Tengo un modelo GLB de una criatura marina con esqueleto (te lo adjunto). Necesito que le agregues 4 clips de animación
nuevos SIN cambiar la malla, las texturas, el esqueleto, la escala ni la orientación (mira hacia +Z, arriba es +Y,
la base en y = 0). Conserva el clip Idle tal como está.

Clips nuevos (nombres exactos, distinguen mayúsculas):
- Swim (1.0 s, bucle perfecto: el último cuadro igual al primero)
- Attack (0.8 s: anticipación clara de 0 a 0.45 s, golpe rápido de 0.45 a 0.6 s, vuelta a la pose de Idle al final)
- Hit (0.3 s: se dobla hacia atrás como si le pegaran de frente y vuelve a Idle)
- Death (1.0 s: termina quieta en la última pose)

Los movimientos tienen que ser GRANDES y claros: el juego muestra la criatura a 30-40 píxeles en un celular, así que un
movimiento sutil no se ve. Mueve los huesos, no la malla entera (salvo donde digo "todo el cuerpo").
Al terminar, verifica: que los 5 clips estén en el GLB, que Swim haga bucle, que la escala y los límites en reposo no
cambiaron, y entrégame el GLB con el mismo nombre de archivo y una lista de los clips con su duración.

Criatura: <pega aquí la línea de la tabla>
```

## Una línea por criatura

| Archivo | Swim | Attack | Death |
|---|---|---|---|
| `enemigo-cangrejo.glb` | Patas en ola de adelante atrás, de lado, pinzas abiertas y cerradas | Levanta las dos pinzas, se agacha y las cierra de golpe al frente | Salta, se voltea panza arriba y patalea |
| `enemigo-ermitano.glb` | Patas asomando de la concha, la concha se balancea | Se mete en la concha y sale de golpe con las pinzas | Se esconde en la concha y la concha rueda de lado |
| `enemigo-langosta.glb` | Patas en ola, cola que se abre y se cierra | Pinzas atrás, golpe de pinzas y coletazo | Se voltea, la cola se enrosca |
| `enemigo-medusa.glb` | Campana que se contrae y se abre (chorro), tentáculos con retraso | Se contrae fuerte y lanza los tentáculos al frente | La campana se deshace lenta y los tentáculos caen |
| `enemigo-medusa-fantasma.glb` | Igual que la medusa, más lento | Igual que la medusa | Se estira hacia arriba y se deshace |
| `enemigo-sardina.glb` | Coletazos rápidos, todo el cuerpo en S | Embestida corta con la boca abierta | Rueda de lado y la cola tiembla |
| `enemigo-pez-globo.glb` | Aletas chicas rápidas, cuerpo casi quieto | Se infla al doble con las púas de punta | Se desinfla temblando |
| `enemigo-tortuga.glb` / `enemigo-tortuga-volcanica.glb` | Remada con las 4 aletas, la de adelante más amplia | Saca la cabeza y muerde | Mete la cabeza y se va de cabeza al fondo |
| `enemigo-caballito.glb` | Aleta dorsal rápida, cola que se enrosca y suelta | (cura a distancia) Se infla un poco y brilla | Se suelta la cola y gira cayendo |
| `enemigo-estrella.glb` | Brazos que ondean de a uno, como caminando | Los 5 brazos se cierran sobre el centro | Brazos que se recogen y gira |
| `enemigo-pez-leon.glb` | Coletazo y abanico de espinas que se abre y cierra | Abre todas las espinas y embiste | Rueda de lado, espinas caídas |
| `enemigo-narval.glb` | Coletazo amplio, todo el cuerpo en S suave | Baja la cabeza y apunta el colmillo; embestida | Rueda de lado |
| `enemigo-foca.glb` | Aletas traseras arriba y abajo, todo el cuerpo ondula como delfín | Se echa atrás y muerde | Rueda de lado y se hunde |
| `enemigo-pez-igneo.glb` | Coletazo, la boca brilla al respirar | Infla las mejillas y escupe | Rueda y se apaga |
| `enemigo-rape.glb` | Aletas lentas, el señuelo se balancea | El señuelo se adelanta y la boca se abre enorme | Rueda, el señuelo cae |
| `enemigo-dragon-algas.glb` | Todo el cuerpo en S lenta, las hojas con retraso | Se enrosca y lanza la cabeza | Se enrosca y cae |
| `enemigo-marinero.glb` | Camina pesado con el agua a la cintura, el farol se balancea | Levanta el farol y golpea | Se arrodilla y se deshace hacia arriba |
| `enemigo-raya.glb` | Alas en ola de adelante atrás (como volando) | Se levanta y cae de golpe con la cola | Se da vuelta y planea al fondo |
| `enemigo-tiburon.glb` | Coletazo amplio, todo el cuerpo en S | Abre la boca grande y embiste | Rueda panza arriba |

**La anguila (`enemigo-anguila.glb`) no hace falta:** su nado en S ya se hornea por código (`SWIM=` en
`tools/sin-navegador/hornear.mjs`). Si se quiere igual, que el `Swim` sea una onda de la cabeza a la cola.

## Cuando lleguen
1. Copiar los GLB nuevos a `assets/models/v3/` (los viejos quedan en git).
2. Hornear cada clip con `tools/sin-navegador/hornear.mjs` (ver su LEEME): `Swim` 16 direcciones × 8 cuadros reemplaza la
   hoja del juego; `Attack` y `Death` 16 × 5 van en hojas aparte.
3. En render.ts: usar la hoja de `Attack` mientras `pose().tell` > 0 o `lungeT` > 0, y la de `Death` en `drawDeath`.
   La postura por código de `anim.ts` se reduce a la mitad para no sumar dos veces el mismo movimiento.
