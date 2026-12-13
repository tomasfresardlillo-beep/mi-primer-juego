# Rebote Neón

Un juego de paletas y pelota con estilo neón: tú contra la computadora.
Está hecho con HTML, CSS y JavaScript puro (sin frameworks ni instalaciones).
Lo creé mientras aprendía *vibe coding*: es mi primer juego.

## 🎮 Juega aquí

### 👉 https://mi-primer-juego-sigma.vercel.app/

También está publicado en GitHub Pages: https://tomasfresardlillo-beep.github.io/mi-primer-juego/

Funciona en computador y en celular. En el celular, ponlo de lado (horizontal) para jugar.

## Cómo se juega
1. Elige la dificultad: **Fácil**, **Normal** o **Difícil**.
2. Tú controlas la paleta **celeste** (izquierda); la computadora controla la **rosada** (derecha).
3. Si la pelota pasa por el lado de la computadora, ganas un punto. Si pasa por tu lado, el punto es para ella.
4. **El primero en llegar a 7 puntos gana el partido.**

## Controles

| Acción | En el computador | En el celular |
|---|---|---|
| Mover mi paleta | Flechas ↑ y ↓ (o arrastrar con el mouse) | Arrastrar el dedo sobre la cancha |
| Elegir dificultad | Clic, o `Tab` y `Enter` | Tocar el botón |
| Pausa y menú de opciones | Tecla `Esc` o `P`, o botón ⏸️ | Tocar el botón ⏸️ |
| Silenciar o activar el sonido | Tecla `M` o botón 🔊 | Tocar el botón 🔊 |

## Consejos
- **Pégale con las puntas de tu paleta:** la pelota sale más inclinada y a la computadora le cuesta más alcanzarla.
- **La pelota se acelera con cada golpe**, así que los peloteos largos se ponen difíciles para los dos.
- La computadora no es perfecta: se mueve más lento que tú, reacciona tarde y a veces apunta mal. En Difícil se equivoca menos.

## Jugarlo sin internet
1. Descarga o clona este proyecto.
2. Haz doble clic en `index.html`.
3. Se abrirá en tu navegador.

## Estructura del proyecto
```
mi-primer-juego/
├── index.html      → La página del juego (cancha, menú y botones)
├── style.css       → Los estilos (colores, tamaños, brillo neón)
├── game.js         → La lógica del juego (movimiento, rebotes, puntos, computadora y sonidos)
├── assets/
│   ├── img/        → Imágenes (vacía: todo se dibuja con código)
│   └── sound/      → Sonidos (vacía: los sonidos se crean con código)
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
