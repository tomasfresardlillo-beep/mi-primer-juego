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
