# Ideas para el juego

Aquí guardo cualquier idea, aunque parezca pequeña.

## Tipo de juego
- **Rebote Neón**: un juego de paletas y pelota. Se juega contra la computadora o de a dos personas en el mismo aparato.
- Debe funcionar en computador y en celular (en el celular se juega mejor de lado, en horizontal).

## Estilo visual
- Fondo azul muy oscuro, como de noche.
- Mi paleta: celeste brillante. Paleta de la computadora: rosada. Las dos con un brillo de neón.
- Pelota redonda y amarilla, con una pequeña estela cuando se mueve.
- Una línea suave y transparente en el centro de la cancha.
- Puntajes arriba, con números grandes y letra redondeada, cada uno del color de su jugador.

## Personajes
- **Yo**: controlo la paleta de la izquierda.
- **La computadora**: controla la paleta de la derecha (rosada).
- **Celeste y Rojo**: los dos jugadores del modo 2 jugadores. Rojo usa la paleta de la derecha, en rojo neón.

## Mecánicas (qué puede hacer el jugador)
- En el computador muevo mi paleta con las flechas ↑ y ↓.
- En el celular muevo mi paleta arrastrando el dedo.
- La pelota rebota en las paletas y en los bordes de arriba y abajo.
- Si la pelota pega en la punta de una paleta, sale más inclinada que si pega en el centro.
- Si la pelota pasa por un lado, el otro jugador gana un punto y la pelota vuelve al centro.
- La computadora sigue la pelota, pero no es perfecta: tiene una velocidad máxima y reacciona un poco tarde, así que se le puede ganar.
- Al empezar elijo la dificultad: Fácil, Normal, Difícil o Imposible (la computadora devuelve 95 de cada 100 pelotas). Cambia la velocidad de reacción y la precisión de la computadora.
- El primero que llega a 7 puntos gana el partido.
- Sonidos futuristas al rebotar y al ganar un punto: láser en las paletas, burbuja en el techo y el suelo, "carga" al ganar un punto y "apagón" al perderlo.
- La pelota se acelera un poco con cada golpe.
- Música de fondo espacial, hecha con código, que se intensifica mientras más rápido va la pelota. Idea mía y de Francisca.
- Botones separados para la música (🎵 o tecla M) y los efectos de sonido (🔊 o tecla E). El juego recuerda la elección.
- Botón de pausa (o las teclas Esc y P) con un menú de opciones: Continuar, Música, Efectos de sonido y Volver al inicio. Idea de Cote.
- Burbujas verdes (poderes) y rojas (desventajas) que cruzan la cancha cada 10 segundos: paleta ancha, rápida, chica y lenta (10 segundos), muralla (salva un punto) y pelota x2 (la tiras con la barra espaciadora, Enter o doble toque). La computadora también las agarra.

## Lo que me gustó
- La estética futurista, tanto en los colores (el estilo neón) como en los sonidos.
- Tener la opción de elegir entre varias dificultades.

## Lo que no me gustó
- Solo se puede jugar contra la computadora.

## Opiniones
Lo que dijeron otras personas que probaron el juego.

- **Mi papá:** le gustó el juego.
- **Cote:** le gustó el juego, el tema de la música, etc. Pero le gustaría un menú de opciones, por ejemplo con un botón de pausa.
- **Francisca:** el juego está muy bueno, pero le falta música de fondo.

## Próxima vuelta: modo 2 jugadores ✅ (hecho)
Para jugar dos personas en el mismo computador o celular (lo que no me gustó era jugar solo contra la computadora).

- En el menú de inicio, un botón "2 jugadores" debajo de las dificultades.
- **Celeste** (izquierda) contra **Rojo** (derecha). En este modo, la paleta de la derecha es de un rojo neón bien brillante en vez de rosada.
- Controles en el computador: Celeste usa `W` y `S`; Rojo usa las flechas ↑ y ↓.
- Controles en el celular: cada uno arrastra el dedo en su mitad de la pantalla, los dos al mismo tiempo.
- Al llegar a 7 puntos: "¡Ganó Celeste!" o "¡Ganó Rojo!", con el color del ganador.
- Los dos usan el sonido de "carga" al ganar un punto.

## Próxima vuelta: burbujas más claras y ayuda
Lo que todavía no me gusta después de agregar las burbujas. Cuando cada cosa quede lista,
la marco con ✅ y anoto cómo quedó.

1. ✅ **Las burbujas no tienen un ícono** que muestre qué poder o desventaja traen. Cada
   burbuja debería llevar dentro una imagen simple.
   **Cómo quedó:** cada burbuja lleva un ícono blanco dibujado con líneas: flecha doble hacia
   afuera (ancha), rayo (rápida), ladrillos (muralla), dos pelotitas (pelota x2), dos flechas
   hacia adentro (chica) y un caracol (lenta). Las burbujas ahora son un poco más grandes.
2. ✅ **Cuando la computadora agarra una desventaja, no baja el porcentaje de pelotas que
   devuelve.** Una paleta chica o lenta debería notarse: la computadora tiene que fallar más.
   **Cómo quedó:** medí con 3.000 tiros cuántas pelotas devuelve la computadora. La paleta
   lenta ya se notaba, pero la chica casi no en las dificultades altas (en Imposible bajaba
   solo de 96% a 92%), porque apunta tan bien que igual le pega con el centro. Ahora, con la
   paleta chica, la computadora se pone "nerviosa" y apunta 2,5 veces peor:

   | Dificultad | Normal | Paleta chica | Paleta lenta |
   |---|---|---|---|
   | Fácil | 53% | 27% | 37% |
   | Normal | 69% | 33% | 43% |
   | Difícil | 85% | 44% | 55% |
   | Imposible | 96% | 68% | 65% |
   Funciona igual en las 4 dificultades (Fácil, Normal, Difícil e Imposible), no solo en Imposible.
3. ✅ **No hay un símbolo de información (ℹ️)** donde se expliquen:
   - qué hace cada poder y cada desventaja;
   - cómo se usa la segunda pelota (pelota x2) en el computador y en el celular;
   - cómo se usa todo en el modo de 2 jugadores.
   **Cómo quedó:** un botón redondo ℹ️ arriba, junto a ⏸️ 🎵 🔊 (o la tecla `I`), abre la
   pantalla "Cómo se juega" con: las 6 burbujas con su mismo dibujo y qué hacen; una tabla
   de controles en el computador (contra la computadora, Celeste y Rojo, con la tecla para
   la pelota x2); y cómo se juega en el celular (arrastrar, doble toque y cada uno en su
   mitad). Si se abre en un partido, el juego se pausa. "✕ Volver" (o Esc) te deja donde estabas.
4. ✅ **No se pueden apagar los poderes.** Quiero una opción en el menú para activar o
   desactivar los poderes (las burbujas), por si quiero jugar sin ellos.
   **Cómo quedó:** un botón verde "Poderes: Sí/No" en el menú de inicio (al lado de
   "2 jugadores") y en el menú de pausa. Con los poderes apagados no salen burbujas, y si
   había una cruzando o un efecto puesto, desaparecen. El juego recuerda la elección.

## Próxima vuelta: tienda de skins
Una tienda para comprar skins (apariencias) con monedas que se ganan jugando. Sin dinero real.
Como el juego no tiene cuentas, todo se guarda en la "libreta" del navegador (como la música
y los poderes): se mantiene al cerrar el navegador y con las actualizaciones, pero se pierde en
otro aparato, en otro navegador, en modo incógnito o si se borran los datos del navegador.
Cuando cada cosa quede lista, la marco con ✅ y anoto cómo quedó.

**Decisiones:**
- Monedas: +5 por cada punto que gano y un premio al ganar el partido (Fácil +20, Normal +40,
  Difícil +80, Imposible +150). Solo contra la computadora: en 2 jugadores no se ganan monedas.
  (Al principio era +1 por punto y premios de 5, 10, 20 y 40, pero probándolo había que ganar
  demasiados partidos para comprar las skins: lo subí.)
- Cada skin se compra una sola vez. En 2 jugadores, la tienda tiene un lugar especial para
  elegir la skin de paleta del jugador 2 (Rojo), entre las que ya compré, sin pagar de nuevo.
- Las skins Épicas 🟣 y Legendarias 🟡 traen un sonido exclusivo.
- Los tableros son oscuros y suaves, para que la pelota y las burbujas siempre se vean bien.

**Rarezas:** ⚪ Común (🪙 50–100) · 🔵 Rara (🪙 120–250) · 🟣 Épica (🪙 300–450) · 🟡 Legendaria (🪙 500–600)

**Paletas:** Celeste (gratis) · Dorada ⚪ 50 · Matrix ⚪ 75 (numeritos que caen) · Hielo 🔵 120
(escarcha) · Arcoíris 🔵 200 · Electricidad 🟣 350 (rayitos, sonido "bzzt") · Galaxia 🟣 450
(estrellitas, sonido de campanita) · **Lava** 🟡 600 (idea mía: gotas de lava que caen, sonido de
chisporroteo).

**Pelotas:** Clásica (gratis) · Pixel ⚪ 100 · Estrella 🔵 120 (gira) · Planeta 🔵 200 (anillo) ·
Cometa 🔵 250 (estela larga) · Fuego 🟣 350 (estela de llamas, sonido "fwoosh") · **Agua** 🟡 500
(idea mía: deja un charco con ondas y gotitas al rebotar en los bordes y las paletas, sonido "splash").

**Tableros:** Neón (gratis) · Retro ⚪ 100 (cuadrícula y sol de los 80) · **Espacio** 🔵 150 ·
**Océano** 🔵 200 · **Selva** 🔵 200 · Ciudad neón 🟣 300 (lluvia, sonido de trueno) · **Volcán** 🟣
400 (brasas, sonido de explosión) · Aurora boreal 🟡 600 (sonido de campanitas). Los de negrita
son ideas mías.

**Pasos:**
1. ✅ **Monedas:** ganarlas, guardarlas y mostrarlas.
   **Cómo quedó:** en el menú de inicio, arriba a la izquierda, se ve "🪙 y el número". Cada
   punto contra la computadora da +1 al tiro (si sales a mitad de partido, no se pierden), y al
   ganar llega el premio de la dificultad. Al terminar, el menú dice cuánto ganaste en ese
   partido. En 2 jugadores no se ganan. Todo se guarda en la libreta.
2. ✅ **Tienda:** la pantalla para comprar y usar skins (con el lugar para el jugador 2).
   **Cómo quedó:** el botón dorado "🛒 Tienda" del menú de inicio abre la tienda, con 4
   pestañas (Paletas, Pelotas, Tableros y Jugador 2) y una tarjeta por skin: su dibujo, su
   nombre, su rareza (el borde es del color de la rareza) y un botón que dice "🪙 precio"
   (apagado si no alcanza), "Usar" o "✔ En uso". En "Jugador 2" se eligen, sin pagar, las
   paletas ya compradas. Las skins que todavía no están dibujadas dicen "🔒 Pronto" y un "?".
3. ✅ **Skins de paleta.**
   **Cómo quedó:** la paleta usa la skin elegida (también la de Rojo en 2 jugadores; la de la
   computadora sigue rosada). Las 7 están listas y animadas: Dorada (un brillo la recorre),
   Matrix (0 y 1 que caen), Hielo (escarcha que titila), Arcoíris (los colores se mueven),
   Electricidad (rayitos en zigzag que chispean alrededor), Galaxia (estrellitas que flotan
   sobre morado y rosado) y Lava (manchas calientes por dentro y gotas que se forman, caen y
   se apagan). Los sonidos exclusivos de las Épicas y la Legendaria van en el paso 6.
4. ✅ **Skins de pelota.**
   **Cómo quedó:** la pelota (y la segunda pelota) usan la skin elegida, cada una con su estela.
   Pixel (cuadrada, estela de cuadraditos), Estrella (gira, deja polvo dorado), Planeta (con
   anillo), Cometa (cola larga que sigue los rebotes), Fuego (bola de fuego que late, con llamas
   que suben y parpadean) y Agua (gota transparente; en cada rebote en un borde o una paleta
   deja un charco: dos ondas que se agrandan y 6 gotitas que saltan y caen; el charco se queda
   donde fue el rebote mientras la pelota sigue). Los sonidos exclusivos van en el paso 6.
5. ✅ **Skins de tablero.**
   **Cómo quedó:** la cancha usa el tablero elegido. Los 7 están listos, animados y oscuros para
   que la pelota y las burbujas se sigan viendo bien: Retro (sol a rayas y cuadrícula que
   avanza), Espacio (estrellas, nebulosa, planeta con anillo y estrella fugaz), Océano (rayos de
   luz, algas y burbujitas), Selva (troncos, lianas, hojas en las esquinas y luciérnagas), Ciudad
   neón (edificios con ventanas que se prenden y apagan, carteles de neón, lluvia y relámpagos),
   Volcán (cráter que brilla, río de lava y brasas que suben) y Aurora boreal (cortinas de luz
   verde, celeste y morada que ondulan sobre montañas). Los sonidos exclusivos van en el paso 6.
6. ✅ **Sonidos exclusivos** de las Épicas y Legendarias.
   **Cómo quedó:** las paletas suenan al golpear la pelota (Electricidad "bzzt", Galaxia
   campanita, Lava chisporroteo), las pelotas al rebotar (Fuego "fwoosh", Agua "splash") y los
   tableros cuando alguien marca un punto (Ciudad neón trueno, Volcán explosión, Aurora
   campanitas). Si la paleta y la pelota tienen sonido, al golpear suena el de la paleta.
   Además, al marcar un punto el tablero reacciona: relámpago, erupción o luces más fuertes.
   En la tienda, las skins con sonido dicen 🔊 y al tocar su dibujo se escucha.
7. ⬜ **Código de guardado (más adelante, si hace falta):** para pasar mis monedas y skins a
   otro aparato.

## Ideas para más adelante
- ✅ (hecho) Agregar música de fondo, para que no haya únicamente efectos de sonido.
- ✅ (hecho) Poder activar y desactivar la música y los efectos de sonido por separado.
