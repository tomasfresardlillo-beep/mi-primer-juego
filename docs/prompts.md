# Prompts que he usado

Aquí guardo los mensajes (prompts) que le doy a la IA y qué resultado obtuve.
Así aprendo qué funciona bien y qué no.

## 2026-12-12 — Estructura inicial
**Prompt:** Crea la estructura de un proyecto de juego web con HTML, CSS y JavaScript puro...
**Resultado:** Se crearon los archivos y carpetas base del proyecto.
**Notas:** 

## 2026-12-13 — Explicación de game.js
**Prompt:** que hace game.js, explicamelo como si tuviera 5 años
**Resultado:** La IA explicó `game.js` con comparaciones simples, sin cambiar código:
- Es el "cerebro" del juego.
- Usa un lápiz mágico (el `pincel`) para dibujar en la cancha.
- Anota en una libreta dónde está cada cosa y los puntos.
- Hace un dibujo animado: mueve, borra y redibuja 60 veces por segundo.
- Escucha las flechas y el dedo.
- Revisa las reglas: rebotes, puntos y la pelota que se acelera.
- La computadora juega como un amigo que no es perfecto: corre más lento, se distrae y a veces apunta mal.
- Al principio espera a que el jugador diga "¡ya!".

**Notas:** Pedir una explicación "como si tuviera 5 años" funciona muy bien para entender
la idea general de un archivo sin perderse en los detalles. Para entender una parte
específica, puedo pedir lo mismo pero de una sola función (por ejemplo, `moverComputadora`).

## 2026-12-13 — Las ideas más importantes del código
**Prompt:** dime las cosas del codigo más importantes y explicamelas como si tuviera 14 años
**Resultado:** La IA explicó las 8 ideas clave de `game.js`, con un pedacito de código de cada una:
1. **El canvas:** una hoja donde se dibuja con código. El punto (0, 0) está arriba a la izquierda y la `y` crece hacia abajo.
2. **Los objetos:** fichas con datos, como `pelota.x` o `jugador.puntos`. El juego consiste en cambiar esos números.
3. **El game loop:** actualizar, dibujar y repetir unas 60 veces por segundo (los FPS).
4. **Delta time:** usar el tiempo entre cuadros (distancia = velocidad × tiempo) para que el juego vaya igual de rápido en todos los aparatos.
5. **Eventos:** `addEventListener` hace que el navegador avise cuando se aprieta una tecla o se toca la pantalla.
6. **Colisiones:** se comparan los 4 lados de dos rectángulos para saber si se tocan (colisión AABB).
7. **Rebotar es cambiar un signo:** la velocidad positiva va hacia un lado y la negativa hacia el otro. En las paletas se usan seno y coseno para el ángulo.
8. **La "IA" de la computadora:** hacerla perfecta es fácil; lo difícil es que parezca humana. Por eso tiene velocidad máxima, error al azar y reacción tardía.
- **Bonus:** las constantes en MAYÚSCULAS son "perillas" para ajustar el juego.

**Notas:** Pedir la explicación "como si tuviera 14 años" dio más detalle que la de 5 años:
nombres reales de las ideas (game loop, delta time, AABB) y relación con lo que se ve en el
colegio (física y trigonometría). La IA propuso un reto: cambiar `ERROR_COMPUTADORA` a `5`
y ver qué tan difícil se pone el juego.

## 2026-12-13 — Música de fondo
Esta consulta fue una conversación de varios prompts, uno detrás de otro:

**Prompt 1:** ahora hagamos la música de fondo
**Resultado:** La IA hizo una canción *synthwave* (electrónica de los años 80) con código, sin
archivos de música: bombo, platillo, bajo y arpegio, en 4 compases que se repiten. Suena durante
los partidos y se calla en pausa y al terminar.

**Prompt 2:** quiero que la musica sea más misteriosa
**Resultado:** La hizo más lenta, con acordes más oscuros, un "colchón" de acordes largos y eco.

**Prompt 3:** no me gusto, es misterioso pero te da una sensacion a antiguedad a algo clasico como
si estuvieras en una pelicula de sherlock homes quiero algo misterioso pero a la vez con esta vibra
futurista, algo más parecido a star wars
**Resultado:** La cambió por una música de película espacial, original (no copiada de ninguna
película): sintetizadores "anchos" con un filtro que se abre, bajo pulsante como motor, arpegio con
sonido de computador, tambores con eco y un "whoosh" que sube. Me gustó: "la música está perfecta".

**Prompt 4:** ahora seria interesante que aumente la intensidad de la musica en relacion con la
velocidad de la pelota
**Resultado:** La música calcula una "intensidad" de 0 a 1 según la rapidez de la pelota. Con más
intensidad se suman platillos rápidos, más bombo y una "alarma"; al marcar un punto se calma.

**Prompt 5:** Sí, haz el commit sin subirlo y sigue con el botón 🎵
**Resultado:** Botones separados para la música (🎵, tecla M) y los efectos (🔊, tecla E), también
en el menú de pausa. Después lo subimos a GitHub.

**Notas:**
- Cuando algo no me gusta, sirve mucho decir **por qué** y dar un ejemplo de lo que sí quiero
  ("suena a Sherlock Holmes, quiero algo como Star Wars"). Con eso la IA entendió qué cambiar:
  las notas tipo cajita de música y los acordes de música clásica.
- La IA no puede escuchar la música: la "grabó" en silencio y midió el volumen con números
  (que no sature y que no haya silencios raros). Pero si suena bonita o no, solo lo puedo decir yo.
- La IA no copia música de películas, porque tiene derechos de autor; hace música original
  con el mismo estilo.
- Ir de a poco funcionó: primero la música, después ajustar el estilo, después la intensidad
  y al final los botones.

## Cosas que mejoraría en el futuro

### Nueva dificultad: Imposible
- ✅ (hecho) Una cuarta dificultad llamada **Imposible**, donde la computadora tenga **95% de precisión**.

### Burbujas de poderes y desventajas ✅ (hecho)
**Cómo aparecen:**
- Burbujas que cruzan el tablero de derecha a izquierda y de izquierda a derecha, a **alturas al azar**.
- La primera burbuja aparece por la derecha o por la izquierda, también **al azar**. Después se van **intercalando**: una por la derecha, otra por la izquierda, y así.
- Aparece una burbuja **cada 10 segundos**.
- Van a una **velocidad media baja**.
- Cuando una burbuja llega al otro borde, **desaparece** por el límite del tablero.

**Cómo se agarran:**
- Hay que **tocar la burbuja con la paleta**.
- **La computadora también puede agarrarlas**, tanto los poderes como las desventajas.
- Si una burbuja es un poder o una desventaja es **completamente al azar**: cada poder y cada desventaja, por sí solo, tiene **la misma probabilidad** de aparecer.

**Poderes (burbujas verdes 🟢):**
1. **Pelota x2:** permite tirar una segunda pelota con la **barra espaciadora**, o con **doble toque** en el celular.
2. **Paleta más ancha.**
3. **Paleta más rápida** (un *boost* de velocidad).
4. **Muralla:** cubre todo tu lado, por detrás de tu paleta, y aguanta **un solo rebote**.

**Desventajas (burbujas rojas 🔴):**
1. **Paleta más chica.**
2. **Paleta más lenta** (un *slow*).

## Lo que no me gustó (nuevo)
- **La monotonía del juego:** después de un rato, todos los partidos se sienten iguales.
