// Aquí irá la lógica del juego (movimiento, puntos, reglas...)

console.log("game.js cargado correctamente");

// Buscamos la cancha en la página
const cancha = document.getElementById("cancha");

// El "pincel" con el que dibujamos en la cancha
const pincel = cancha.getContext("2d");

// Medidas de la cancha por dentro (son las mismas del index.html)
const ANCHO = cancha.width;  // 800
const ALTO = cancha.height;  // 450

// Pintamos el fondo azul muy oscuro, como de noche
pincel.fillStyle = "#0b1033";
pincel.fillRect(0, 0, ANCHO, ALTO);
