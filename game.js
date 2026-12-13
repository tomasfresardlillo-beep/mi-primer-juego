// Aquí irá la lógica del juego (movimiento, puntos, reglas...)

console.log("game.js cargado correctamente");

// Buscamos la cancha en la página
const cancha = document.getElementById("cancha");

// El "pincel" con el que dibujamos en la cancha
const pincel = cancha.getContext("2d");

// Medidas de la cancha por dentro (son las mismas del index.html)
const ANCHO = cancha.width;  // 800
const ALTO = cancha.height;  // 450

// ---------- Colores del juego ----------
const COLOR_FONDO = "#0b1033";       // azul muy oscuro
const COLOR_JUGADOR = "#3df2ff";     // celeste brillante
const COLOR_COMPUTADORA = "#ff4fa3"; // rosado
const COLOR_PELOTA = "#ffe14d";      // amarillo

// ---------- Las cosas del juego ----------
// Cada cosa guarda dónde está (x, y) y cuánto mide.
// x = distancia desde el borde izquierdo; y = distancia desde el borde de arriba.

const ANCHO_PALETA = 12;
const ALTO_PALETA = 80;

// Mi paleta, a la izquierda y centrada de arriba a abajo
const jugador = {
  x: 24,
  y: ALTO / 2 - ALTO_PALETA / 2,
  puntos: 0
};

// La paleta de la computadora, a la derecha
const computadora = {
  x: ANCHO - 24 - ANCHO_PALETA,
  y: ALTO / 2 - ALTO_PALETA / 2,
  puntos: 0
};

// La pelota, en el centro de la cancha
const pelota = {
  x: ANCHO / 2,
  y: ALTO / 2,
  radio: 8
};

// ---------- Funciones para dibujar ----------

// Pinta todo el fondo
function dibujarFondo() {
  pincel.fillStyle = COLOR_FONDO;
  pincel.fillRect(0, 0, ANCHO, ALTO);
}

// Dibuja la línea suave del centro
function dibujarLineaCentro() {
  pincel.strokeStyle = "rgba(255, 255, 255, 0.15)"; // blanco casi transparente
  pincel.lineWidth = 2;
  pincel.beginPath();
  pincel.moveTo(ANCHO / 2, 0);
  pincel.lineTo(ANCHO / 2, ALTO);
  pincel.stroke();
}

// Dibuja una paleta con brillo de neón
function dibujarPaleta(paleta, color) {
  pincel.fillStyle = color;
  pincel.shadowColor = color; // el brillo es del mismo color
  pincel.shadowBlur = 20;     // qué tan grande es el brillo
  pincel.beginPath();
  pincel.roundRect(paleta.x, paleta.y, ANCHO_PALETA, ALTO_PALETA, 6); // esquinas redondeadas
  pincel.fill();
  pincel.shadowBlur = 0;      // apagamos el brillo para lo siguiente
}

// Dibuja la pelota redonda
function dibujarPelota() {
  pincel.fillStyle = COLOR_PELOTA;
  pincel.shadowColor = COLOR_PELOTA;
  pincel.shadowBlur = 20;
  pincel.beginPath();
  pincel.arc(pelota.x, pelota.y, pelota.radio, 0, Math.PI * 2); // un círculo completo
  pincel.fill();
  pincel.shadowBlur = 0;
}

// Escribe los puntajes arriba, cada uno del color de su jugador
function dibujarPuntajes() {
  pincel.font = "bold 64px 'Trebuchet MS', Arial, sans-serif";
  pincel.textAlign = "center";
  pincel.textBaseline = "top";

  pincel.fillStyle = COLOR_JUGADOR;
  pincel.fillText(jugador.puntos, ANCHO / 4, 24);         // a la izquierda

  pincel.fillStyle = COLOR_COMPUTADORA;
  pincel.fillText(computadora.puntos, (ANCHO * 3) / 4, 24); // a la derecha
}

// Dibuja todo el juego, en orden: lo primero queda atrás
function dibujar() {
  dibujarFondo();
  dibujarLineaCentro();
  dibujarPuntajes();
  dibujarPaleta(jugador, COLOR_JUGADOR);
  dibujarPaleta(computadora, COLOR_COMPUTADORA);
  dibujarPelota();
}

dibujar();
