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
const VELOCIDAD_PALETA = 420; // cuántos puntos se mueve mi paleta en 1 segundo con las flechas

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
  radio: 8,
  // Velocidad: cuántos puntos avanza en 1 segundo
  velocidadX: 300, // positiva = hacia la derecha, negativa = hacia la izquierda
  velocidadY: 180  // positiva = hacia abajo, negativa = hacia arriba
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

// ---------- Controles: teclado (computador) ----------

// Recordamos qué flechas están apretadas en este momento
const teclas = {
  arriba: false,
  abajo: false
};

// Cuando se aprieta una tecla
document.addEventListener("keydown", function (evento) {
  if (evento.key === "ArrowUp") {
    teclas.arriba = true;
    evento.preventDefault(); // evita que la página se desplace
  }
  if (evento.key === "ArrowDown") {
    teclas.abajo = true;
    evento.preventDefault();
  }
});

// Cuando se suelta una tecla
document.addEventListener("keyup", function (evento) {
  if (evento.key === "ArrowUp") {
    teclas.arriba = false;
  }
  if (evento.key === "ArrowDown") {
    teclas.abajo = false;
  }
});

// ---------- Controles: dedo (celular) ----------
// "pointer" sirve para el dedo en el celular y también para el mouse.

// Pone el centro de mi paleta a la altura del dedo
function moverPaletaConDedo(evento) {
  // La cancha se ve más grande o más chica que 800 x 450,
  // así que convertimos la altura del dedo a medidas de la cancha
  const rectangulo = cancha.getBoundingClientRect();
  const yDedo = (evento.clientY - rectangulo.top) * (ALTO / rectangulo.height);
  jugador.y = yDedo - ALTO_PALETA / 2;
  limitarPaleta(jugador);
}

// Al tocar la cancha, la paleta salta a la altura del dedo
cancha.addEventListener("pointerdown", moverPaletaConDedo);

// Al arrastrar el dedo, la paleta lo sigue
cancha.addEventListener("pointermove", function (evento) {
  if (evento.buttons > 0) { // solo si el dedo (o el botón del mouse) está apretado
    moverPaletaConDedo(evento);
  }
});

// ---------- Movimiento ----------

// Evita que una paleta se salga de la cancha por arriba o por abajo
function limitarPaleta(paleta) {
  if (paleta.y < 0) {
    paleta.y = 0;
  }
  if (paleta.y > ALTO - ALTO_PALETA) {
    paleta.y = ALTO - ALTO_PALETA;
  }
}

// Mueve mi paleta si hay una flecha apretada
function moverJugador(segundos) {
  if (teclas.arriba) {
    jugador.y = jugador.y - VELOCIDAD_PALETA * segundos;
  }
  if (teclas.abajo) {
    jugador.y = jugador.y + VELOCIDAD_PALETA * segundos;
  }
  limitarPaleta(jugador);
}

// Devuelve la pelota al centro y la lanza hacia el otro lado
function reiniciarPelota() {
  pelota.x = ANCHO / 2;
  pelota.y = ALTO / 2;
  pelota.velocidadX = -pelota.velocidadX; // cambia de lado
  // Elige al azar si sale hacia arriba o hacia abajo
  if (Math.random() < 0.5) {
    pelota.velocidadY = -pelota.velocidadY;
  }
}

// Mueve la pelota un poquito. "segundos" es el tiempo desde la vuelta anterior.
function moverPelota(segundos) {
  pelota.x = pelota.x + pelota.velocidadX * segundos;
  pelota.y = pelota.y + pelota.velocidadY * segundos;

  // Rebote en el borde de arriba
  if (pelota.y - pelota.radio < 0) {
    pelota.y = pelota.radio;                       // la dejamos justo en el borde
    pelota.velocidadY = Math.abs(pelota.velocidadY); // ahora va hacia abajo
  }

  // Rebote en el borde de abajo
  if (pelota.y + pelota.radio > ALTO) {
    pelota.y = ALTO - pelota.radio;
    pelota.velocidadY = -Math.abs(pelota.velocidadY); // ahora va hacia arriba
  }

  // Si sale por la izquierda o por la derecha, vuelve al centro
  // (en el paso 7 esto también sumará un punto)
  if (pelota.x + pelota.radio < 0 || pelota.x - pelota.radio > ANCHO) {
    reiniciarPelota();
  }
}

// ---------- El bucle del juego ----------
// Se repite unas 60 veces por segundo: mover, dibujar, y otra vez.

let tiempoAnterior = performance.now(); // la hora de la vuelta anterior

function bucle(tiempoActual) {
  // Cuánto tiempo pasó desde la vuelta anterior, en segundos
  let segundos = (tiempoActual - tiempoAnterior) / 1000;
  tiempoAnterior = tiempoActual;

  // Si el juego estuvo en pausa (por ejemplo, cambiaste de pestaña),
  // no dejamos que la pelota dé un salto enorme
  if (segundos > 0.05) {
    segundos = 0.05;
  }

  moverJugador(segundos);
  moverPelota(segundos);
  dibujar();

  requestAnimationFrame(bucle); // pide al navegador la siguiente vuelta
}

requestAnimationFrame(bucle); // ¡arranca el juego!
