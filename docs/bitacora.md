# Bitácora del proyecto

Aquí anoto lo que hago cada día: qué avancé, qué problemas tuve y cómo los resolví.

## 2026-12-12
- Creé la estructura inicial del proyecto.
- index.html muestra "Hola, este será mi juego".

## 2026-12-13
- Inicié Git en la carpeta, con la rama principal llamada `main`.
- Hice el primer commit: "Estructura inicial del proyecto".
- Creé el repositorio público en GitHub y subí el primer commit:
  https://github.com/tomasfresardlillo-beep/mi-primer-juego
- Elegí el juego: **Rebote Neón**, un juego de paletas y pelota contra la computadora.
- Paso 1 del plan: anoté en `docs/ideas.md` el estilo visual, los jugadores y las reglas.
- Paso 2 del plan: creé la cancha. Es un `canvas` (área de dibujo) de 800 x 450 con fondo
  azul oscuro, que se agranda o achica para caber en la pantalla sin deformarse.
- Paso 3 del plan: dibujé todo quieto: mi paleta celeste, la paleta rosada de la computadora,
  la pelota amarilla, la línea suave del centro y los puntajes en 0. Las paletas y la pelota
  tienen brillo de neón.
- Paso 4 del plan: creé el bucle del juego (se repite unas 60 veces por segundo). La pelota
  se mueve, rebota en los bordes de arriba y abajo, y si sale por un lado vuelve al centro.
  Por ahora atraviesa las paletas.
- Paso 5 del plan: ya puedo mover mi paleta con las flechas ↑ ↓ en el computador y
  arrastrando el dedo en el celular (también funciona arrastrando con el mouse).
  La paleta no se sale de la cancha.
- Paso 6 del plan: la pelota rebota en las dos paletas. Si pega en el centro sale derecha,
  y si pega en una punta sale inclinada (hasta 60 grados). La rapidez no cambia.
- Paso 7 del plan: el juego cuenta puntos. Si la pelota sale por la izquierda gana la
  computadora, y si sale por la derecha gano yo. La pelota vuelve al centro y saca hacia
  el que perdió el punto.
- Paso 8 del plan: la computadora mueve su paleta. Sigue la pelota, pero se mueve más lento
  que yo, solo reacciona cuando la pelota pasa la mitad y apunta con un error al azar.
  La primera versión devolvía casi el 100% de las pelotas; la ajusté y ahora devuelve
  cerca de 3 de cada 4 (y menos con tiros inclinados).
- Paso 9, parte 1: el juego empieza en pausa, con el título "Rebote Neón" y el mensaje
  "Toca o presiona una tecla para empezar". Nada se mueve hasta tocar o apretar una tecla.
- Paso 9, parte 2: la pelota se acelera un 5% con cada golpe de paleta, desde 350 hasta un
  máximo de 550, y vuelve a 350 después de cada punto. Probé que a la rapidez máxima
  nunca atraviesa una paleta, ni siquiera en aparatos lentos.
- Paso 9, parte 3: la pelota deja una estela amarilla. El juego recuerda sus últimas 12
  posiciones y dibuja en cada una un círculo cada vez más chico y transparente.
  La estela se borra cuando la pelota vuelve al centro después de un punto.
- Paso 9, parte 4: si la pantalla está en vertical, se esconde la cancha y aparece el aviso
  "Gira tu celular para jugar", con un celular que se acuesta. Mientras tanto el juego
  queda en pausa. Con esto terminé los 9 pasos del plan: ¡el juego está completo!
- Nuevo: pantalla de inicio con 3 dificultades (Fácil, Normal, Difícil). Son botones de HTML
  encima de la cancha, que funcionan con mouse, dedo y teclado. Cada dificultad cambia la
  velocidad de reacción de la computadora (qué tan rápido mueve su paleta y cuándo empieza
  a seguir la pelota) y su precisión (cuánto se equivoca al apuntar). En pruebas, la
  computadora devuelve 45% de las pelotas en Fácil, 70% en Normal y 88% en Difícil.
- Nuevo: el primero que llega a 7 puntos gana el partido. El juego se detiene y vuelve el
  menú con "¡Ganaste!" (celeste) o "Perdiste" (rosado), el resultado final y los botones
  de dificultad para jugar de nuevo.
- Nuevo: sonidos hechos con código (Web Audio API), sin archivos. "Bip" al rebotar en una
  paleta, "bip" más grave en el techo y el suelo, dos notas que suben cuando gano un punto
  y dos que bajan cuando lo gana la computadora. El sonido se prende al elegir la dificultad,
  porque los navegadores no dejan sonar nada antes de que el jugador toque algo.
- Cambié los sonidos por unos más futuristas, que combinan con el estilo neón. Ahora la nota
  se desliza (sube o baja) en vez de quedarse fija, y algunos tienen eco:
  - Paleta: un disparo láser "piu" que cae de agudo a grave.
  - Techo y suelo: una burbuja electrónica "blup" que sube.
  - Punto mío: algo que se "carga" y sube, como al agarrar un poder.
  - Punto de la computadora: una máquina que se apaga, con un zumbido que cae.
  Grabé los sonidos en silencio con el navegador para medirlos: ninguno satura y tienen
  un volumen parejo.
- Nuevo: botón para silenciar el sonido (🔊 / 🔇), arriba al centro de la cancha. También
  funciona con la tecla M. El juego recuerda la elección con `localStorage` (una "libreta"
  del navegador que no se borra al cerrar la página). Si el navegador no deja usar esa
  libreta, el botón funciona igual, solo que no se recuerda.
- Publiqué el juego con GitHub Pages, desde la rama `main`. Ahora se puede jugar desde
  cualquier computador o celular con este enlace:
  https://tomasfresardlillo-beep.github.io/mi-primer-juego/
  Cada vez que suba cambios a `main`, la página se actualiza sola en uno o dos minutos.
- Actualicé el `README.md`: ahora tiene el nombre del juego, el enlace para jugar, cómo se
  juega, una tabla con los controles de computador y celular, consejos y el estado
  "Terminado y publicado".
- Agregué al `README.md` el enlace del juego en Vercel:
  https://mi-primer-juego-sigma.vercel.app/
  Ahora es el enlace principal, y el de GitHub Pages quedó como segunda opción.
- Nuevo (idea de Cote): botón de pausa ⏸ junto al 🔊, que solo aparece durante un partido.
  También funciona con las teclas Esc y P. Abre un menú de opciones con "Continuar",
  "Efectos de sonido: Sí/No" y "Volver al inicio". El juego también se pone en pausa solo
  si cambias de pestaña o si pones el celular en vertical en medio de un partido.
- Empecé el modo 2 jugadores (anotado en `docs/ideas.md`, sección "Próxima vuelta").
  Paso 2: botón "2 jugadores" en el menú. En ese modo, Celeste (izquierda) usa W y S, y Rojo
  (derecha) usa las flechas; la computadora deja de jugar y la paleta de la derecha pasa a
  ser rojo neón. Contra la computadora, ahora también se puede jugar con W y S.
  Falta: los controles táctiles de a dos, y los mensajes y sonidos del final.
- Paso 3 del modo 2 jugadores: controles táctiles de a dos. En 2 jugadores, el dedo que toca
  la mitad izquierda mueve a Celeste y el de la mitad derecha a Rojo, los dos al mismo tiempo.
  Cada dedo tiene su propio número; el juego anota qué paleta mueve cada uno, así que sigue
  moviendo la misma aunque cruce al otro lado. Contra la computadora, toda la pantalla
  sigue moviendo la paleta celeste.
- Paso 4 del modo 2 jugadores: al llegar a 7 aparece "¡Ganó Celeste!" o "¡Ganó Rojo!" con el
  color del ganador, y el botón "2 jugadores" queda listo para la revancha (con Enter).
  En 2 jugadores, los dos usan el sonido de "carga" al ganar un punto.
- Paso 5 del modo 2 jugadores: actualicé el `README.md` con los dos modos de juego y tablas
  de controles separadas (contra la computadora, 2 jugadores, y lo que sirve en los dos).
  Con esto el modo 2 jugadores quedó terminado.
- Música de fondo, paso 1 (idea mía y de Francisca): una canción synthwave hecha con código,
  sin archivos, con bombo, platillo, bajo y arpegio. Son 4 compases (La menor, Fa, Do, Sol)
  de 8,5 segundos que se repiten. Suena durante los partidos, se calla en pausa y al terminar,
  y vuelve al continuar. Por ahora el botón 🔊 silencia la música y los efectos juntos.
  La grabé en silencio para medirla: suena todo el tiempo y, aun con 3 efectos encima,
  no satura (fuerza máxima 0,48 de 1).
- Música más misteriosa (lo pedí yo): más lenta (96 pulsos por minuto en vez de 112), con
  acordes más oscuros (La menor, Si bemol, La menor, Mi mayor), un "colchón" de acordes largos
  que aparecen despacio, eco en el arpegio y un ritmo con más espacio (menos bombo, platillo
  más suave, bajo más grave). Ahora la canción dura 10 segundos. La medí igual que antes:
  mismo volumen, sin silencios raros, y el eco no se acumula de una vuelta a la otra.
- No me gustó: era misteriosa pero sonaba antigua, como película de Sherlock Holmes. La cambié
  por una de película espacial (original): colchón de sintetizador "ancho" (2 notas un poco
  desafinadas) con un filtro que se abre, bajo pulsante como motor, arpegio con onda cuadrada
  (sonido de computador), bombo profundo, golpe con eco y un "whoosh" que sube antes de
  repetir. Acordes: La menor, Fa, Re menor, Fa menor. Dura 9,6 segundos. Medida: no satura
  (0,48 de 1 con efectos encima), sin silencios y el eco no se acumula.
- ¡La música quedó perfecta! Idea nueva: la música se intensifica con la rapidez de la pelota.
  La intensidad va de 0 (pelota recién sale) a 1 (velocidad máxima, unos 10 golpes).
  Desde 0,3 se suman platillos más rápidos; desde 0,6 el bombo suena el doble; desde 0,9 el
  arpegio se duplica una octava arriba, como alarma. Además el bajo y el arpegio se van
  poniendo más brillantes. Al marcar un punto la pelota sale lenta y la música se calma.
  Medido: con todo a full no satura (0,48 de 1 con efectos encima).
- Botón 🎵: ahora la música y los efectos se prenden y apagan por separado. Arriba están los
  botones 🎵 (música, tecla M) y 🔊 (efectos, tecla E); con la música apagada, el 🎵 se ve débil
  y tachado. En el menú de pausa se agregó "Música: Sí/No" (morado). El juego recuerda los dos.
  Ojo: antes la tecla M silenciaba todo; ahora M es la música y E los efectos.
  Actualicé el README y las ideas (las dos ideas de sonido quedaron hechas).

## 2026-12-14
- Anoté en `docs/prompts.md` las mejoras que quiero para el futuro: la dificultad Imposible
  (95% de precisión) y las burbujas de poderes (verdes) y desventajas (rojas). También anoté
  algo que no me gustó: la monotonía del juego.
- Empezamos a agregar las ideas nuevas, de a una. Paso 1: la dificultad **Imposible** (botón
  morado). Para elegirla, medí con 3.000 tiros de prueba cuántas pelotas devuelve la
  computadora: Fácil 51%, Normal 69%, Difícil 86% e Imposible 95%. Ahora las dos filas del
  menú miden lo mismo, así "2 jugadores" queda alineado con los cuatro botones.
- Paso 2 de las ideas nuevas: las **burbujas**. Cada 10 segundos de juego, una burbuja (como
  pompa de jabón) cruza la cancha a una altura al azar y desaparece por el otro borde. La
  primera sale por un lado al azar y después se turnan. Tarda unos 6 segundos en cruzar.
  En pausa se quedan quietas, y al terminar el partido desaparecen. Por ahora solo cruzan:
  todavía no se pueden agarrar.
- Paso 3: agarrar las burbujas. Cada burbuja trae al azar uno de 6 efectos, todos con la misma
  probabilidad: 4 poderes (burbuja verde) y 2 desventajas (burbuja roja). Se agarran tocándolas
  con la paleta (también la computadora o Rojo); la pelota las atraviesa. Al agarrarla suena
  un "tiriring" (poder) o un zumbido que baja (desventaja), y la burbuja se revienta en un
  anillo que se agranda. Los efectos todavía no hacen nada: eso viene en los próximos pasos.
- Paso 4: los efectos de las burbujas. Paleta ancha (1,5 veces más alta), chica (un poco más
  de la mitad), rápida (60% más rápida) y lenta (a la mitad). Cada efecto dura 10 segundos y
  se ve escrito debajo del puntaje, con los segundos que le quedan (verde o rojo). Si agarras
  otra burbuja, el efecto nuevo reemplaza al anterior. Funcionan para mí, la computadora y
  Rojo. Para que "rápida" y "lenta" funcionen también con el dedo, ahora la paleta sigue al
  dedo con una velocidad máxima (normalmente casi al instante). Pelota x2 y muralla todavía
  no hacen nada: vienen en los pasos 5 y 6.
- Paso 5: la **muralla**. Una línea verde brillante detrás de la paleta, de arriba a abajo,
  que aguanta un solo rebote y después se rompe (con un "crash" y un anillo verde). No tiene
  límite de tiempo (lo decidimos juntos). Va aparte de los otros efectos: se puede tener la
  paleta ancha y la muralla a la vez, y una burbuja roja no la quita. Si agarras otra muralla
  teniendo una, no se acumulan. Probé que funcione aunque la pelota vaya a toda velocidad y
  el juego vaya a tirones.
- Paso 6 (el último de las ideas nuevas): la **pelota x2**. Con la burbuja verde guardas una
  segunda pelota y la tiras cuando quieras: barra espaciadora (Celeste), Enter (Rojo) o doble
  toque en el celular. Sale desde el centro de tu paleta hacia el rival. La computadora la tira
  apenas la agarra. Con dos pelotas, las dos valen punto: la que sale desaparece y se sigue con
  la otra. Para esto tuve que cambiar el código para que mover, rebotar y dibujar funcionen con
  cualquier pelota, no solo con una; y la computadora vigila la pelota que viene más cerca.
  Probé un partido de 4 minutos al azar lleno de pelotas x2 y murallas: sin errores.
  Actualicé el README (sección de burbujas y controles nuevos), ideas y prompts.
- Nueva vuelta (anotada en `docs/ideas.md`): íconos en las burbujas, que la computadora falle
  más con una desventaja, y un botón de información. Punto 1 listo: cada burbuja tiene un ícono
  blanco hecho con líneas (flecha doble, rayo, ladrillos, dos pelotitas, flechas hacia adentro
  y caracol). Agrandé las burbujas de 18 a 22 para que se vean bien, también en el celular.
- Punto 2 listo: la computadora falla más con una desventaja. Medí con 3.000 tiros: la paleta
  lenta ya se notaba, pero la chica casi no en Difícil e Imposible (96% → 92%). Ahora, con la
  paleta chica, apunta 2,5 veces peor. En Imposible: normal 96%, chica 68%, lenta 65%.
- Punto 3 listo: el botón ℹ️ (o la tecla I) abre la pantalla "Cómo se juega", con las 6
  burbujas (con el mismo dibujo que en la cancha), los controles en el computador y en el
  celular, y el modo 2 jugadores. Pausa el partido, y "✕ Volver" (o Esc) te deja donde estabas.
  La primera versión no cabía en la pantalla y había que bajar; la reordené (burbujas arriba
  en 3 columnas, controles abajo en 2) y moví "Volver" a la esquina: ahora cabe todo.
- Aclaración: lo de la computadora con desventajas ya funcionaba en las 4 dificultades, no
  solo en Imposible. Anoté una idea nueva: poder apagar los poderes desde el menú.
- Punto 4 listo: botón verde "Poderes: Sí/No" en el menú de inicio (al lado de "2 jugadores")
  y en el de pausa. Con los poderes apagados no salen burbujas, y las que había y los efectos
  desaparecen. El juego lo recuerda. Con 5 botones, el título "Pausa" quedaba debajo de los
  botones redondos: achiqué un poco el menú de pausa para que quepa.
  Con esto quedaron hechos los 4 puntos de la vuelta "burbujas más claras y ayuda".
- Nueva vuelta: tienda de skins. Anoté en ideas.md la lista final (8 paletas, 7 pelotas y 8
  tableros, con rarezas, precios y sonidos exclusivos) y las decisiones (en 2 jugadores no se
  ganan monedas; el jugador 2 puede usar las skins que ya compré).
- Paso 1 listo: monedas. +1 por punto contra la computadora y un premio al ganar (Fácil 5,
  Normal 10, Difícil 20, Imposible 40). Se ven en el menú de inicio y se guardan en la libreta.
  Agregué una protección para que el partido no pueda "terminar dos veces" y pagar doble.
- Paso 2 listo: la tienda. Botón "🛒 Tienda" en el menú de inicio, con pestañas Paletas,
  Pelotas, Tableros y Jugador 2, y una tarjeta por skin (dibujo, nombre, rareza y botón para
  comprar, usar o "en uso"). Las compras y las skins puestas se guardan en la libreta. Por
  ahora solo están listas las gratis; las demás dicen "🔒 Pronto" hasta que las dibujemos.
- Paso 3, primera parte: la paleta ya se dibuja con la skin elegida (también la de Rojo en
  2 jugadores; la de la computadora sigue rosada). Listas para comprar: Dorada, Matrix, Hielo
  y Arcoíris, todas animadas. Las muestras de la tienda usan la misma receta que la cancha,
  así que se ven igual, y también se mueven.
- Paso 3 listo: las 3 paletas especiales. Electricidad (rayitos en zigzag que cambian 12
  veces por segundo), Galaxia (estrellitas que flotan y titilan) y Lava (manchas calientes y
  gotas que se forman, caen y se apagan; en la tienda caen "hacia abajo" aunque la paleta esté
  acostada). Ya están las 7 paletas de pago.
- Paso 4, primera parte: la pelota ya se dibuja con la skin elegida, cada una con su estela.
  Listas: Pixel, Estrella, Planeta y Cometa. Alargué la estela de 12 a 24 posiciones para la
  cola del Cometa (las demás siguen usando las últimas 12, así que la Clásica se ve igual).
- Paso 4 listo: las pelotas Fuego (llamas que suben y parpadean) y Agua (en cada rebote en un
  borde o una paleta deja un charco con ondas y gotitas que saltan). Los charcos se guardan en
  una lista con la hora en que nacieron y se borran solos a los 0,6 segundos. Ya están las 6
  pelotas de pago.
- Paso 5, primera parte: la cancha ya usa el tablero elegido. Listos: Retro, Espacio y Océano,
  animados y oscuros para que la pelota y las burbujas se sigan viendo bien. En la tienda, la
  muestra es la misma cancha achicada.
- Paso 5 listo: los tableros Selva, Ciudad neón, Volcán y Aurora boreal. Medí cuánto tarda
  cada tablero en dibujarse: la Aurora tardaba 6,4 ms (de 16,7 ms que hay por dibujo) y además
  se veía muy apagada. La hice más liviana (el degradado de cada cinta se arma una sola vez y
  se estira) y más brillante. Ahora todos tardan menos de 5 ms. Ya están todas las skins.
- Probando el juego, había que ganar demasiados partidos para juntar monedas. Las subí: +5 por
  punto (antes +1) y premios de 20, 40, 80 y 150 (antes 5, 10, 20 y 40). Un partido ganado en
  Normal da 75 monedas (antes 17): la primera skin sale con un solo partido.
- Para probar todas las skins hice "regalo-skins.html": una página que me da las 20 skins en mi
  navegador (y otra opción para quitármelas). Está en .gitignore, así que nunca se sube: en
  GitHub y Vercel las skins se siguen comprando con monedas.
- Paso 6 listo: sonidos exclusivos para las 8 skins Épicas y Legendarias, hechos con código
  (osciladores y ruido filtrado). Las paletas suenan al golpear, las pelotas al rebotar y los
  tableros al marcar un punto, y en ese momento el tablero reacciona (relámpago, erupción,
  luces). En la tienda se pueden escuchar tocando el dibujo. Medí el volumen de cada sonido
  y emparejé el Volcán (muy fuerte) y el Fuego (muy bajito).
  Con esto queda completa la vuelta de la tienda de skins.
