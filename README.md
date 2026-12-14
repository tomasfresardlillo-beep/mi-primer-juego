# Rebote Neón

Un juego de paletas y pelota con estilo neón: contra la computadora o de a dos en el mismo aparato.
Está hecho con HTML, CSS y JavaScript puro (sin frameworks ni instalaciones).
Lo creé mientras aprendía *vibe coding*: es mi primer juego.

## 🎮 Juega aquí

### 👉 https://mi-primer-juego-sigma.vercel.app/

También está publicado en GitHub Pages: https://tomasfresardlillo-beep.github.io/mi-primer-juego/

Funciona en computador y en celular. En el celular, ponlo de lado (horizontal) para jugar.

## Cómo se juega
En el menú de inicio eliges cómo jugar:

- **Contra la computadora:** elige la dificultad (**Fácil**, **Normal**, **Difícil** o **Imposible**). Tú eres la paleta **celeste** (izquierda) y la computadora la **rosada** (derecha).
- **2 jugadores:** dos personas en el mismo computador, celular o tablet. **Celeste** (izquierda) contra **Rojo** (derecha, en rojo neón).

En los dos modos:
1. Si la pelota pasa por el lado del rival, ganas un punto.
2. **El primero en llegar a 7 puntos gana el partido.**
3. Durante el partido suena una música espacial que **se intensifica mientras más rápido va la pelota**.

## Burbujas de poderes y desventajas
Cada 10 segundos, una burbuja cruza la cancha (una vez desde la derecha, otra desde la izquierda).
**Tócala con tu paleta para agarrarla.** La computadora también puede agarrarlas. La pelota las atraviesa.

| Burbuja | Qué hace | Cuánto dura |
|---|---|---|
| 🟢 Paleta ancha | Tu paleta crece | 10 segundos |
| 🟢 Paleta rápida | Tu paleta se mueve más rápido | 10 segundos |
| 🟢 Muralla | Una barrera detrás de tu paleta que salva **un** punto | Hasta que la pelota choque con ella |
| 🟢 Pelota x2 | Guardas una segunda pelota y la tiras cuando quieras | Hasta que la tires |
| 🔴 Paleta chica | Tu paleta se achica | 10 segundos |
| 🔴 Paleta lenta | Tu paleta se mueve más lento | 10 segundos |

Debajo de cada puntaje se ve qué tiene cada paleta. Si agarras una burbuja de 10 segundos teniendo otra, la nueva reemplaza a la anterior.
Con dos pelotas en la cancha, las dos valen punto: la que sale desaparece y se sigue jugando con la otra.
¿Prefieres jugar sin burbujas? Elige **"Poderes: No"** en el menú de inicio o en el de pausa (el juego lo recuerda).

## Monedas 🪙

Jugando contra la computadora ganas monedas: **+5 por cada punto** y un **premio si ganas el partido**.

| Fácil | Normal | Difícil | Imposible |
|---|---|---|---|
| +20 | +40 | +80 | +150 |

En 2 jugadores no se ganan monedas. Las ves en el menú de inicio (arriba a la izquierda) y se
guardan en tu navegador: si juegas en otro aparato o en modo incógnito, empiezas de cero.
Se gastan en la **🛒 Tienda** del menú de inicio: cada skin se compra una sola vez, y en la pestaña
"Jugador 2" eliges la paleta de Rojo entre las que ya compraste. Hay 7 paletas, 6 pelotas y 7 tableros
de pago, todos animados. Las Épicas y Legendarias tienen **sonido propio** (dicen 🔊 en la tienda:
toca su dibujo para escucharlo).

## Controles

### Contra la computadora

| Acción | En el computador | En el celular |
|---|---|---|
| Mover mi paleta | Flechas ↑ y ↓, o `W` y `S` (o arrastrar con el mouse) | Arrastrar el dedo sobre la cancha |
| Tirar la pelota x2 | Barra espaciadora (o doble clic) | Doble toque en la cancha |

### 2 jugadores

| Jugador | Mover en el computador | Tirar pelota x2 | En el celular o tablet |
|---|---|---|---|
| **Celeste** (izquierda) | `W` (arriba) y `S` (abajo) | Barra espaciadora | Arrastrar el dedo en la **mitad izquierda**; doble toque para tirar |
| **Rojo** (derecha) | Flechas ↑ y ↓ | `Enter` | Arrastrar el dedo en la **mitad derecha**; doble toque para tirar |

En el celular, los dos pueden tocar al mismo tiempo. En una tablet hay más espacio para los dedos.

### En los dos modos

| Acción | En el computador | En el celular |
|---|---|---|
| Elegir cómo jugar | Clic, o `Tab` y `Enter` | Tocar el botón |
| Pausa y menú de opciones | Tecla `Esc` o `P`, o botón ⏸️ | Tocar el botón ⏸️ |
| Ver cómo se juega (burbujas y controles) | Tecla `I` o botón ℹ️ | Tocar el botón ℹ️ |
| Apagar o prender la música | Tecla `M` o botón 🎵 | Tocar el botón 🎵 |
| Apagar o prender los efectos de sonido | Tecla `E` o botón 🔊 | Tocar el botón 🔊 |

La música y los efectos también se pueden cambiar desde el menú de pausa, y el juego recuerda lo que elegiste.

## Consejos
- **Guarda la pelota x2 para el momento justo:** por ejemplo, tírala cuando la otra pelota va hacia tu rival, así tiene que cuidar dos a la vez.
- **Pégale con las puntas de tu paleta:** la pelota sale más inclinada y a tu rival le cuesta más alcanzarla.
- **La pelota se acelera con cada golpe**, así que los peloteos largos se ponen difíciles para los dos.
- La computadora no es perfecta: se mueve más lento que tú, reacciona tarde y a veces apunta mal. En Difícil se equivoca menos, y en Imposible devuelve 95 de cada 100 pelotas: ¡suerte!

## Jugarlo sin internet
1. Descarga o clona este proyecto.
2. Haz doble clic en `index.html`.
3. Se abrirá en tu navegador.

## Estructura del proyecto
```
mi-primer-juego/
├── index.html      → La página del juego (cancha, menú y botones)
├── style.css       → Los estilos (colores, tamaños, brillo neón)
├── game.js         → La lógica del juego (movimiento, rebotes, puntos, computadora, 2 jugadores, burbujas, sonidos y música)
├── assets/
│   ├── img/        → Imágenes (vacía: todo se dibuja con código)
│   └── sound/      → Sonidos (vacía: los sonidos y la música se crean con código)
├── docs/
│   ├── bitacora.md → Diario de avances
│   ├── ideas.md    → Ideas para el juego
│   └── prompts.md  → Prompts usados con la IA
├── CLAUDE.md       → Instrucciones para la IA que me ayuda a programar
├── README.md       → Este archivo
└── .gitignore      → Archivos que Git debe ignorar
```

## Estado
✅ Terminado y publicado. Puede que le agregue cosas nuevas más adelante.
