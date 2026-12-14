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
const COLOR_ROJO = "#ff2a3a";        // rojo neón, para la paleta de la derecha en modo 2 jugadores

// ¿Contra quién se juega? "computadora" o "dos" (dos personas en el mismo aparato)
let modo = "computadora";

// El color de la paleta de la derecha: rosado contra la computadora, rojo en 2 jugadores
let colorDerecha = COLOR_COMPUTADORA;
const COLOR_PELOTA = "#ffe14d";      // amarillo

// ---------- Las cosas del juego ----------
// Cada cosa guarda dónde está (x, y) y cuánto mide.
// x = distancia desde el borde izquierdo; y = distancia desde el borde de arriba.

const ANCHO_PALETA = 12;
const ALTO_PALETA = 80;         // el alto normal de una paleta (con los efectos puede cambiar)
const VELOCIDAD_PALETA = 420; // cuántos puntos se mueve mi paleta en 1 segundo con las flechas
const VELOCIDAD_DEDO = 1400;  // qué tan rápido sigue la paleta al dedo o al mouse (casi al instante)

// Cada paleta guarda, además de su lugar y sus puntos:
// - alto: su alto actual (cambia con los efectos "ancha" y "chica")
// - efecto: el efecto de burbuja que tiene ahora ("ancha", "lenta", etc.), o null si no tiene
// - tiempoEfecto: cuántos segundos le quedan a ese efecto
// - destinoDedo: la altura a la que la lleva el dedo (o null si nadie la está tocando)
// - muralla: true si tiene una muralla detrás (de una burbuja verde)
// - pelotaGuardada: true si tiene una pelota extra guardada para tirar (de una burbuja verde)

// Mi paleta, a la izquierda y centrada de arriba a abajo
const jugador = {
  x: 24,
  y: ALTO / 2 - ALTO_PALETA / 2,
  puntos: 0,
  alto: ALTO_PALETA,
  efecto: null,
  tiempoEfecto: 0,
  destinoDedo: null,
  muralla: false,
  pelotaGuardada: false
};

// La paleta de la computadora, a la derecha
const computadora = {
  x: ANCHO - 24 - ANCHO_PALETA,
  y: ALTO / 2 - ALTO_PALETA / 2,
  puntos: 0,
  alto: ALTO_PALETA,
  efecto: null,
  tiempoEfecto: 0,
  destinoDedo: null,
  muralla: false,
  pelotaGuardada: false
};

// Cómo juega la computadora en cada dificultad (para que no sea perfecta):
// - velocidad: qué tan rápido mueve su paleta (la mía se mueve a 420)
// - lineaReaccion: empieza a seguir la pelota cuando pasa esta línea
//   (más cerca de ella = reacciona más tarde)
// - error: cuánto puede equivocarse al apuntar, hacia arriba o abajo (más grande = menos precisa)
const DIFICULTADES = {
  // "premio" = las monedas que ganas si le ganas el partido a la computadora
  facil:   { velocidad: 160, lineaReaccion: ANCHO * 0.6, error: 70, premio: 20 },
  normal:  { velocidad: 200, lineaReaccion: ANCHO * 0.5, error: 55, premio: 40 },
  dificil: { velocidad: 260, lineaReaccion: ANCHO * 0.35, error: 35, premio: 80 },
  // Imposible: devuelve 95 de cada 100 pelotas (medido con 3.000 tiros de prueba)
  imposible: { velocidad: 320, lineaReaccion: ANCHO * 0.25, error: 20, premio: 150 }
};
let dificultad = DIFICULTADES.normal; // la dificultad elegida en el menú
let errorPunteria = 0;                // el error que tiene en esta jugada

// ¿El juego está andando? Empieza en pausa, esperando al jugador
let jugando = false;

// ¿El partido está en pausa? (solo puede estarlo si estamos jugando)
let enPausa = false;

// El primero que llega a estos puntos gana el partido
const PUNTOS_PARA_GANAR = 7;

// La pelota se acelera con cada golpe de paleta
const ACELERACION = 1.05;    // cada golpe la hace un 5% más rápida
const RAPIDEZ_MAXIMA = 550;  // nunca más rápida que esto, para que no atraviese las paletas
                             // (al empezar cada punto, la rapidez es 350)

// La estela: una lista con las últimas posiciones por donde pasó la pelota
let estela = [];
const LARGO_ESTELA = 24; // cuántas posiciones recordamos (la pelota Cometa usa las 24; las demás, las últimas 12)

// La pelota, en el centro de la cancha
// (Es "let" y no "const" porque con el poder "pelota x2" puede cambiar por otra pelota)
let pelota = {
  x: ANCHO / 2,
  y: ALTO / 2,
  radio: 8,
  // Velocidad: cuántos puntos avanza en 1 segundo
  velocidadX: 300, // positiva = hacia la derecha, negativa = hacia la izquierda
  velocidadY: 180  // positiva = hacia abajo, negativa = hacia arriba
};

// La segunda pelota del poder "pelota x2": null si no hay ninguna en la cancha
let pelotaExtra = null;

// ---------- Funciones para dibujar ----------

// Pinta todo el fondo, con la skin de tablero elegida
function dibujarFondo() {
  dibujarSkinTablero(pincel, skinPuesta.tablero, performance.now() / 1000);
}

// ---------- Skins de tablero ----------
// Dibuja el fondo de la cancha entera (800 x 450) con la skin "idSkin".
// Regla: todos son oscuros y suaves, para que la pelota y las burbujas siempre se vean bien.
function dibujarSkinTablero(lapiz, idSkin, tiempo) {
  lapiz.save();

  if (idSkin === "retro") {
    // Retro: un atardecer de los años 80, con un sol a rayas y un suelo de cuadrícula que avanza
    const horizonte = ALTO * 0.55;
    const cielo = lapiz.createLinearGradient(0, 0, 0, horizonte);
    cielo.addColorStop(0, "#070318");
    cielo.addColorStop(1, "#2a0a40");
    lapiz.fillStyle = cielo;
    lapiz.fillRect(0, 0, ANCHO, horizonte);

    // El sol: un círculo de amarillo a rosado, con franjas cortadas en la parte de abajo
    const sol = lapiz.createLinearGradient(0, horizonte - 110, 0, horizonte);
    sol.addColorStop(0, "#ffcf3d");
    sol.addColorStop(1, "#ff2a8a");
    lapiz.globalAlpha = 0.35; // suavecito, para que no moleste
    lapiz.fillStyle = sol;
    lapiz.beginPath();
    lapiz.arc(ANCHO / 2, horizonte, 110, Math.PI, Math.PI * 2); // medio sol, asomándose
    lapiz.fill();
    lapiz.fillStyle = "#2a0a40"; // las franjas: rayas del color del cielo encima del sol
    for (let i = 0; i < 5; i++) {
      lapiz.fillRect(ANCHO / 2 - 115, horizonte - 12 - i * 16, 230, 3 + i * 0.3);
    }
    lapiz.globalAlpha = 1;

    // El suelo y su cuadrícula morada
    lapiz.fillStyle = "#08021a";
    lapiz.fillRect(0, horizonte, ANCHO, ALTO - horizonte);
    lapiz.strokeStyle = "rgba(200, 60, 255, 0.35)";
    lapiz.lineWidth = 1.5;
    // Líneas que salen del centro del horizonte hacia abajo (como si se alejaran)
    for (let i = -10; i <= 10; i++) {
      lapiz.beginPath();
      lapiz.moveTo(ANCHO / 2 + i * 20, horizonte);
      lapiz.lineTo(ANCHO / 2 + i * 120, ALTO);
      lapiz.stroke();
    }
    // Líneas acostadas que se acercan: más juntas lejos (arriba) y más separadas cerca (abajo)
    const avance = (tiempo * 0.5) % 1; // se mueven hacia ti
    for (let i = 0; i < 8; i++) {
      const parte = (i + avance) / 8;               // de 0 (horizonte) a 1 (abajo)
      const lineaY = horizonte + (ALTO - horizonte) * parte * parte;
      lapiz.beginPath();
      lapiz.moveTo(0, lineaY);
      lapiz.lineTo(ANCHO, lineaY);
      lapiz.stroke();
    }

  } else if (idSkin === "espacio") {
    // Espacio: estrellas que titilan y se mueven lento, un planeta lejano y estrellas fugaces
    lapiz.fillStyle = "#04051a";
    lapiz.fillRect(0, 0, ANCHO, ALTO);

    // Una nube de colores (nebulosa) muy suave
    const nebulosa = lapiz.createRadialGradient(200, 120, 0, 200, 120, 260);
    nebulosa.addColorStop(0, "rgba(120, 50, 200, 0.22)");
    nebulosa.addColorStop(1, "rgba(120, 50, 200, 0)");
    lapiz.fillStyle = nebulosa;
    lapiz.fillRect(0, 0, ANCHO, ALTO);

    // 120 estrellas, cada una en su lugar, avanzando despacio hacia la izquierda
    lapiz.fillStyle = "#ffffff";
    for (let i = 0; i < 120; i++) {
      const lejos = azarFijo(i + 0.3);                 // las lejanas son chicas y lentas
      const estrellaX = (azarFijo(i) * ANCHO - tiempo * (3 + lejos * 10)) % ANCHO;
      const estrellaY = azarFijo(i + 0.7) * ALTO;
      lapiz.globalAlpha = (0.3 + 0.5 * lejos) * (0.6 + 0.4 * Math.sin(tiempo * 2 + i));
      lapiz.beginPath();
      lapiz.arc(estrellaX < 0 ? estrellaX + ANCHO : estrellaX, estrellaY, 0.6 + lejos, 0, Math.PI * 2);
      lapiz.fill();
    }
    lapiz.globalAlpha = 1;

    // Un planeta grande en la esquina, medio escondido, con un anillo
    const planeta = lapiz.createRadialGradient(650, 360, 10, 690, 410, 120);
    planeta.addColorStop(0, "#3a4a9a");
    planeta.addColorStop(1, "#0d1033");
    lapiz.fillStyle = planeta;
    lapiz.beginPath();
    lapiz.arc(690, 410, 110, 0, Math.PI * 2);
    lapiz.fill();
    lapiz.strokeStyle = "rgba(180, 160, 255, 0.25)";
    lapiz.lineWidth = 4;
    lapiz.beginPath();
    lapiz.ellipse(690, 410, 175, 30, -0.25, 0, Math.PI * 2);
    lapiz.stroke();

    // Una estrella fugaz cada 4 segundos, que cruza en 0,7 segundos
    const vuelta = Math.floor(tiempo / 4);
    const fugaz = (tiempo % 4) / 0.7; // de 0 a 1 mientras cruza
    if (fugaz < 1) {
      const inicioX = 100 + azarFijo(vuelta) * 500;
      const inicioY = 20 + azarFijo(vuelta + 0.5) * 120;
      const puntaX = inicioX + fugaz * 260;
      const puntaY = inicioY + fugaz * 110;
      const cola = lapiz.createLinearGradient(puntaX - 90, puntaY - 38, puntaX, puntaY);
      cola.addColorStop(0, "rgba(255, 255, 255, 0)");
      cola.addColorStop(1, "rgba(255, 255, 255, " + (1 - fugaz) * 0.8 + ")");
      lapiz.strokeStyle = cola;
      lapiz.lineWidth = 2;
      lapiz.beginPath();
      lapiz.moveTo(puntaX - 90, puntaY - 38);
      lapiz.lineTo(puntaX, puntaY);
      lapiz.stroke();
    }

  } else if (idSkin === "oceano") {
    // Océano: el fondo del mar, con rayos de luz que se mecen, algas y burbujitas que suben
    const agua = lapiz.createLinearGradient(0, 0, 0, ALTO);
    agua.addColorStop(0, "#07305a");
    agua.addColorStop(1, "#020a1c");
    lapiz.fillStyle = agua;
    lapiz.fillRect(0, 0, ANCHO, ALTO);

    // Rayos de luz que bajan inclinados desde arriba y se mecen
    lapiz.fillStyle = "rgba(160, 220, 255, 0.05)";
    for (let i = 0; i < 5; i++) {
      const centro = 80 + i * 170 + Math.sin(tiempo * 0.6 + i) * 30;
      lapiz.beginPath();
      lapiz.moveTo(centro - 25, 0);
      lapiz.lineTo(centro + 25, 0);
      lapiz.lineTo(centro + 120, ALTO);
      lapiz.lineTo(centro + 40, ALTO);
      lapiz.closePath();
      lapiz.fill();
    }

    // Algas que se mecen, abajo
    lapiz.strokeStyle = "rgba(30, 120, 90, 0.45)";
    lapiz.lineWidth = 5;
    lapiz.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const baseX = 40 + i * 92 + azarFijo(i) * 30;
      const altoAlga = 50 + azarFijo(i + 0.5) * 70;
      const meneo = Math.sin(tiempo * 1.2 + i) * 12;
      lapiz.beginPath();
      lapiz.moveTo(baseX, ALTO);
      lapiz.quadraticCurveTo(baseX - meneo, ALTO - altoAlga / 2, baseX + meneo, ALTO - altoAlga);
      lapiz.stroke();
    }

    // La arena del fondo
    lapiz.fillStyle = "#03111f";
    lapiz.beginPath();
    lapiz.moveTo(0, ALTO);
    for (let x = 0; x <= ANCHO; x += 40) {
      lapiz.lineTo(x, ALTO - 14 - Math.sin(x / 90) * 6);
    }
    lapiz.lineTo(ANCHO, ALTO);
    lapiz.fill();

    // 25 burbujitas que suben haciendo zigzag
    lapiz.strokeStyle = "rgba(180, 230, 255, 0.35)";
    lapiz.lineWidth = 1.2;
    for (let i = 0; i < 25; i++) {
      const rapidez = 20 + azarFijo(i + 0.2) * 30;
      const burbujaY = ALTO + 10 - ((azarFijo(i + 0.9) * ALTO + tiempo * rapidez) % (ALTO + 20));
      const burbujaX = azarFijo(i) * ANCHO + Math.sin(tiempo * 2 + i) * 6;
      lapiz.beginPath();
      lapiz.arc(burbujaX, burbujaY, 1.5 + azarFijo(i + 0.4) * 3, 0, Math.PI * 2);
      lapiz.stroke();
    }

  } else if (idSkin === "selva") {
    // Selva: de noche en la selva, con troncos al fondo, lianas, hojas en los bordes
    // y luciérnagas que flotan y se prenden y apagan
    const fondo = lapiz.createLinearGradient(0, 0, 0, ALTO);
    fondo.addColorStop(0, "#04160c");
    fondo.addColorStop(1, "#020a05");
    lapiz.fillStyle = fondo;
    lapiz.fillRect(0, 0, ANCHO, ALTO);

    // Troncos al fondo, muy oscuros
    lapiz.fillStyle = "#03100a";
    for (let i = 0; i < 7; i++) {
      const troncoX = 30 + i * 120 + azarFijo(i) * 50;
      const grosor = 18 + azarFijo(i + 0.5) * 22;
      lapiz.fillRect(troncoX, 0, grosor, ALTO);
    }

    // Lianas que cuelgan desde arriba y se mecen
    lapiz.strokeStyle = "rgba(40, 110, 60, 0.45)";
    lapiz.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const lianaX = 60 + i * 140 + azarFijo(i + 2) * 40;
      const largo = 60 + azarFijo(i + 3) * 90;
      const meneo = Math.sin(tiempo * 0.8 + i) * 10;
      lapiz.beginPath();
      lapiz.moveTo(lianaX, 0);
      lapiz.quadraticCurveTo(lianaX + meneo, largo / 2, lianaX + meneo * 0.5, largo);
      lapiz.stroke();
    }

    // Hojas grandes en las 4 esquinas: óvalos verdes girados, que se mecen un poquito
    const esquinas = [[0, 0], [ANCHO, 0], [0, ALTO], [ANCHO, ALTO]];
    esquinas.forEach(function (esquina, e) {
      for (let h = 0; h < 5; h++) {
        lapiz.save();
        lapiz.translate(esquina[0], esquina[1]);
        // Hacia dónde apunta la hoja: hacia el centro de la cancha, abiertas en abanico
        const haciaElCentro = Math.atan2(ALTO / 2 - esquina[1], ANCHO / 2 - esquina[0]);
        lapiz.rotate(haciaElCentro + (h - 2) * 0.35 + Math.sin(tiempo * 0.7 + e + h) * 0.04);
        lapiz.fillStyle = h % 2 === 0 ? "rgba(14, 70, 36, 0.8)" : "rgba(10, 52, 28, 0.8)";
        lapiz.beginPath();
        lapiz.ellipse(55 + h * 4, 0, 60 + h * 6, 13, 0, 0, Math.PI * 2);
        lapiz.fill();
        lapiz.restore();
      }
    });

    // 30 luciérnagas: dan vueltas despacio y se prenden y apagan
    lapiz.fillStyle = "#d8ff6a";
    lapiz.shadowColor = "#d8ff6a";
    lapiz.shadowBlur = 8;
    for (let i = 0; i < 30; i++) {
      const luzX = azarFijo(i) * ANCHO + Math.sin(tiempo * 0.5 + i) * 30;
      const luzY = azarFijo(i + 0.6) * ALTO + Math.cos(tiempo * 0.4 + i * 1.3) * 20;
      lapiz.globalAlpha = Math.max(0, Math.sin(tiempo * 1.5 + i * 3)) * 0.8;
      lapiz.beginPath();
      lapiz.arc(luzX, luzY, 1.8, 0, Math.PI * 2);
      lapiz.fill();
    }

  } else if (idSkin === "ciudad") {
    // Ciudad neón: edificios con ventanas encendidas, carteles de neón, lluvia y algún relámpago
    const cielo = lapiz.createLinearGradient(0, 0, 0, ALTO);
    cielo.addColorStop(0, "#07041a");
    cielo.addColorStop(1, "#1c0830");
    lapiz.fillStyle = cielo;
    lapiz.fillRect(0, 0, ANCHO, ALTO);

    // Un relámpago cada 7 segundos, y otro cuando alguien marca un punto (con su trueno):
    // el cielo se ilumina dos veces seguidas, un instante (muy suave)
    let relampago = tiempo % 7;
    if (tiempo - ultimoPuntoTablero < 1) {
      relampago = tiempo - ultimoPuntoTablero; // el relámpago del punto
    }
    if (relampago < 0.12 || (relampago > 0.2 && relampago < 0.28)) {
      lapiz.fillStyle = "rgba(200, 210, 255, 0.07)";
      lapiz.fillRect(0, 0, ANCHO, ALTO);
    }

    // Los edificios, de izquierda a derecha, cada uno con su ancho y su alto
    const coloresVentana = ["#3df2ff", "#ff4fa3", "#ffe14d"];
    let edificioX = 0;
    let n = 0;
    while (edificioX < ANCHO) {
      const ancho = 50 + azarFijo(n) * 60;
      const alto = 90 + azarFijo(n + 0.5) * 150;
      const techo = ALTO - alto;
      lapiz.fillStyle = "#06040e";
      lapiz.fillRect(edificioX, techo, ancho - 4, alto);
      // Las ventanas: algunas prendidas, y de vez en cuando una se apaga o se prende
      for (let fila = 0; techo + 12 + fila * 16 < ALTO - 8; fila++) {
        for (let col = 0; 8 + col * 12 < ancho - 12; col++) {
          const numero = n * 100 + fila * 10 + col;
          const prendida = azarFijo(numero + Math.floor(tiempo / 3 + azarFijo(numero) * 3) * 0.01) < 0.35;
          if (prendida) {
            lapiz.globalAlpha = 0.45;
            lapiz.fillStyle = coloresVentana[numero % 3];
            lapiz.fillRect(edificioX + 8 + col * 12, techo + 12 + fila * 16, 5, 7);
          }
        }
      }
      lapiz.globalAlpha = 1;
      // Algunos edificios tienen un cartel de neón en el techo
      if (azarFijo(n + 0.9) < 0.35) {
        const colorCartel = coloresVentana[n % 3];
        lapiz.strokeStyle = colorCartel;
        lapiz.shadowColor = colorCartel;
        lapiz.shadowBlur = 10;
        lapiz.lineWidth = 2;
        lapiz.globalAlpha = 0.5 + 0.2 * Math.sin(tiempo * 3 + n); // el neón titila un poco
        lapiz.strokeRect(edificioX + 8, techo - 14, ancho - 22, 9);
        lapiz.shadowBlur = 0;
        lapiz.globalAlpha = 1;
      }
      edificioX = edificioX + ancho;
      n++;
    }

    // La lluvia: 90 rayitas que caen inclinadas
    lapiz.strokeStyle = "rgba(150, 180, 255, 0.22)";
    lapiz.lineWidth = 1;
    lapiz.beginPath();
    for (let i = 0; i < 90; i++) {
      const gotaY = (azarFijo(i + 0.3) * ALTO + tiempo * (380 + azarFijo(i) * 120)) % (ALTO + 20) - 20;
      const gotaX = (azarFijo(i) * (ANCHO + 60) - gotaY * 0.15) ;
      lapiz.moveTo(gotaX, gotaY);
      lapiz.lineTo(gotaX - 3, gotaY + 14);
    }
    lapiz.stroke();

  } else if (idSkin === "volcan") {
    // Volcán: un volcán al fondo con el cráter brillando, un río de lava abajo y brasas que suben
    const cielo = lapiz.createLinearGradient(0, 0, 0, ALTO);
    cielo.addColorStop(0, "#120303");
    cielo.addColorStop(0.7, "#2a0804");
    cielo.addColorStop(1, "#1a0503");
    lapiz.fillStyle = cielo;
    lapiz.fillRect(0, 0, ANCHO, ALTO);

    // El brillo del cráter, que late despacio
    // Cuando alguien marca un punto, hace "erupción": el brillo sube de golpe y se calma en 1,5 s
    const erupcion = Math.max(0, 1 - (tiempo - ultimoPuntoTablero) / 1.5);
    const latido = 0.25 + 0.08 * Math.sin(tiempo * 1.5) + erupcion * 0.45;
    const brillo = lapiz.createRadialGradient(ANCHO / 2, 210, 0, ANCHO / 2, 210, 220);
    brillo.addColorStop(0, "rgba(255, 90, 0, " + latido + ")");
    brillo.addColorStop(1, "rgba(255, 90, 0, 0)");
    lapiz.fillStyle = brillo;
    lapiz.fillRect(0, 0, ANCHO, ALTO);

    // La montaña del volcán, oscura, con la boca arriba
    lapiz.fillStyle = "#0e0303";
    lapiz.beginPath();
    lapiz.moveTo(60, ALTO);
    lapiz.quadraticCurveTo(300, 380, 360, 215); // la ladera izquierda, curvada
    lapiz.lineTo(440, 215);                     // la boca
    lapiz.quadraticCurveTo(500, 380, 740, ALTO); // la ladera derecha
    lapiz.fill();
    // Un hilo de lava que baja por la montaña
    lapiz.strokeStyle = "rgba(255, 90, 0, 0.35)";
    lapiz.lineWidth = 3;
    lapiz.beginPath();
    lapiz.moveTo(420, 216);
    lapiz.quadraticCurveTo(470, 300, 455, 400);
    lapiz.stroke();

    // El río de lava abajo, con ondas que se mueven
    const lava = lapiz.createLinearGradient(0, ALTO - 30, 0, ALTO);
    lava.addColorStop(0, "#ff7a00");
    lava.addColorStop(1, "#8a0e00");
    lapiz.fillStyle = lava;
    lapiz.globalAlpha = 0.6;
    lapiz.beginPath();
    lapiz.moveTo(0, ALTO);
    for (let x = 0; x <= ANCHO; x += 20) {
      lapiz.lineTo(x, ALTO - 20 - Math.sin(x / 50 + tiempo * 1.5) * 5);
    }
    lapiz.lineTo(ANCHO, ALTO);
    lapiz.fill();
    lapiz.globalAlpha = 1;

    // 40 brasas que suben desde abajo, se mecen y se apagan al subir
    lapiz.fillStyle = "#ffa53d";
    for (let i = 0; i < 40; i++) {
      const recorrido = (azarFijo(i + 0.2) * ALTO + tiempo * (25 + azarFijo(i) * 35)) % ALTO;
      const brasaY = ALTO - recorrido;
      const brasaX = azarFijo(i + 0.7) * ANCHO + Math.sin(tiempo + i) * 15;
      lapiz.globalAlpha = (1 - recorrido / ALTO) * 0.8;
      lapiz.beginPath();
      lapiz.arc(brasaX, brasaY, 1 + azarFijo(i + 0.4) * 1.5, 0, Math.PI * 2);
      lapiz.fill();
    }

  } else if (idSkin === "aurora") {
    // Aurora boreal: estrellas, cortinas de luz de colores que ondulan y montañas nevadas
    const cielo = lapiz.createLinearGradient(0, 0, 0, ALTO);
    cielo.addColorStop(0, "#020713");
    cielo.addColorStop(1, "#06182a");
    lapiz.fillStyle = cielo;
    lapiz.fillRect(0, 0, ANCHO, ALTO);

    lapiz.fillStyle = "#ffffff";
    for (let i = 0; i < 60; i++) {
      lapiz.globalAlpha = 0.2 + 0.4 * Math.abs(Math.sin(tiempo + i));
      lapiz.beginPath();
      lapiz.arc(azarFijo(i) * ANCHO, azarFijo(i + 0.5) * ALTO * 0.7, 0.9, 0, Math.PI * 2);
      lapiz.fill();
    }

    // Las cortinas: 3 cintas de colores. Cada cinta son muchas rayitas paradas que se
    // desvanecen hacia abajo; su altura sube y baja como una ola.
    // "lighter" hace que donde se cruzan las cintas brillen más.
    lapiz.globalCompositeOperation = "lighter";
    const coloresCinta = [[57, 255, 154], [61, 220, 255], [180, 107, 255]]; // verde, celeste, morado
    // Cuando alguien marca un punto, las luces brillan el doble y se calman en 2 segundos
    const brilloPunto = Math.max(0, 1 - (tiempo - ultimoPuntoTablero) / 2);
    for (let c = 0; c < 3; c++) {
      const color = coloresCinta[c];
      // El degradado de la cinta se arma UNA vez, de alto 1, y después se estira para cada
      // rayita con "scale". Así es mucho más liviano que armar uno nuevo por rayita.
      const cortina = lapiz.createLinearGradient(0, 0, 0, 1);
      cortina.addColorStop(0, "rgba(" + color + ", 0)");
      cortina.addColorStop(0.3, "rgba(" + color + ", 1)");
      cortina.addColorStop(1, "rgba(" + color + ", 0)");
      lapiz.fillStyle = cortina;
      for (let x = 0; x < ANCHO; x += 8) {
        const arriba = 60 + c * 35 + Math.sin(x * 0.007 + tiempo * 0.5 + c * 2) * 40 + Math.sin(x * 0.02 + tiempo * 0.3) * 12;
        const largo = 110 + Math.sin(x * 0.012 + tiempo * 0.7 + c) * 35;
        // Partes más y menos brillantes, que van cambiando
        lapiz.globalAlpha = (0.16 + 0.1 * Math.sin(x * 0.03 + tiempo + c)) * (1 + brilloPunto);
        lapiz.save();
        lapiz.translate(x, arriba);
        lapiz.scale(1, largo); // estiramos el degradado de alto 1 hasta el largo de la rayita
        lapiz.fillRect(0, 0, 8, 1);
        lapiz.restore();
      }
    }
    lapiz.globalCompositeOperation = "source-over"; // volvemos a dibujar normal
    lapiz.globalAlpha = 1;

    // Dos filas de montañas: las de atrás más claras, las de adelante más oscuras
    const filas = [{ color: "#0a1a2c", base: ALTO - 90, alto: 70, n: 7 }, { color: "#040c16", base: ALTO - 40, alto: 55, n: 9 }];
    filas.forEach(function (fila, f) {
      lapiz.fillStyle = fila.color;
      lapiz.beginPath();
      lapiz.moveTo(0, ALTO);
      for (let i = 0; i <= fila.n; i++) {
        const picoX = (i / fila.n) * ANCHO;
        lapiz.lineTo(picoX - ANCHO / fila.n / 2, fila.base + 10);
        lapiz.lineTo(picoX, fila.base - fila.alto * (0.5 + 0.5 * azarFijo(i + f * 10)));
      }
      lapiz.lineTo(ANCHO, ALTO);
      lapiz.fill();
    });

  } else {
    // Neón: el fondo azul muy oscuro de siempre
    lapiz.fillStyle = COLOR_FONDO;
    lapiz.fillRect(0, 0, ANCHO, ALTO);
  }

  lapiz.restore();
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

// Dibuja una paleta con brillo de neón, de un solo color (la de la computadora)
function dibujarPaleta(paleta, color) {
  pincel.fillStyle = color;
  pincel.shadowColor = color; // el brillo es del mismo color
  pincel.shadowBlur = 20;     // qué tan grande es el brillo
  pincel.beginPath();
  pincel.roundRect(paleta.x, paleta.y, ANCHO_PALETA, paleta.alto, 6); // esquinas redondeadas
  pincel.fill();
  pincel.shadowBlur = 0;      // apagamos el brillo para lo siguiente
}

// ---------- Skins de paleta ----------
// Dibuja una paleta parada con la skin "idSkin", en el rectángulo (x, y, ancho, alto).
// "lapiz" es dónde se dibuja: la cancha, o el dibujito de muestra de la tienda.
// "tiempo" son los segundos que pasaron desde que se abrió el juego: sirve para las animaciones.
// "acostada" es true en la tienda, donde la paleta se dibuja girada: así la lava sabe hacia
// dónde es "abajo" para que sus gotas caigan bien.

// Un número "al azar" entre 0 y 1, pero siempre el mismo para el mismo "n".
// Sirve para que los rayos y las estrellas no salten a lugares distintos en cada dibujo.
function azarFijo(n) {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s); // nos quedamos solo con los decimales
}

function dibujarSkinPaleta(lapiz, idSkin, x, y, ancho, alto, tiempo, acostada) {
  lapiz.save(); // guardamos cómo estaba el lápiz, para dejarlo igual al final

  // La forma de la paleta: un rectángulo con las esquinas redondeadas
  lapiz.beginPath();
  lapiz.roundRect(x, y, ancho, alto, 6);

  if (idSkin === "dorada") {
    // Dorada: un degradado de dorado claro a oscuro, y un brillo blanco que la recorre
    const degradado = lapiz.createLinearGradient(x, 0, x + ancho, 0);
    degradado.addColorStop(0, "#fff3b0");
    degradado.addColorStop(0.5, "#ffcf3d");
    degradado.addColorStop(1, "#c88a00");
    lapiz.fillStyle = degradado;
    lapiz.shadowColor = "#ffcf3d";
    lapiz.shadowBlur = 20;
    lapiz.fill();
    lapiz.shadowBlur = 0;
    lapiz.clip(); // desde aquí, lo que dibujemos queda solo dentro de la paleta
    // El brillo baja por la paleta y vuelve a empezar cada 2 segundos
    const brilloY = y - 20 + ((tiempo % 2) / 2) * (alto + 40);
    lapiz.fillStyle = "rgba(255, 255, 255, 0.7)";
    lapiz.fillRect(x, brilloY, ancho, 8);

  } else if (idSkin === "matrix") {
    // Matrix: verde oscuro con borde verde, y numeritos (0 y 1) que caen por dentro
    lapiz.fillStyle = "#002b0e";
    lapiz.shadowColor = "#39ff6a";
    lapiz.shadowBlur = 20;
    lapiz.fill();
    lapiz.shadowBlur = 0;
    lapiz.strokeStyle = "#39ff6a";
    lapiz.lineWidth = 2;
    lapiz.stroke();
    lapiz.clip();
    lapiz.font = "bold " + Math.round(ancho * 0.85) + "px monospace";
    lapiz.textAlign = "center";
    lapiz.textBaseline = "top";
    const separacion = ancho;                          // cada numerito ocupa un cuadradito
    const bajada = (tiempo * 40) % separacion;         // cuánto bajaron (40 por segundo)
    const vueltas = Math.floor((tiempo * 40) / separacion);
    for (let i = -1; i * separacion < alto; i++) {
      const numero = (i - vueltas) * 7;                // cada fila tiene su "número de fila" fijo
      // ¿0 o 1? Depende de la fila, así cada numerito mantiene su valor mientras baja
      lapiz.fillStyle = "rgba(57, 255, 106, " + (0.35 + (Math.abs(numero) % 5) * 0.15) + ")";
      lapiz.fillText(Math.abs(numero) % 3 === 0 ? "1" : "0", x + ancho / 2, y + i * separacion + bajada);
    }

  } else if (idSkin === "hielo") {
    // Hielo: azul clarito, con brillitos de escarcha que se prenden y se apagan
    const degradado = lapiz.createLinearGradient(x, 0, x + ancho, 0);
    degradado.addColorStop(0, "#f0fdff");
    degradado.addColorStop(1, "#6fd3ff");
    lapiz.fillStyle = degradado;
    lapiz.shadowColor = "#8fe3ff";
    lapiz.shadowBlur = 20;
    lapiz.fill();
    lapiz.shadowBlur = 0;
    lapiz.clip();
    for (let i = 0; i < 6; i++) {
      // Cada brillito tiene su lugar fijo y titila a su propio ritmo
      const brilloX = x + ancho * (0.25 + ((i * 37) % 50) / 100);
      const brilloY = y + alto * ((i * 0.17 + 0.08) % 1);
      lapiz.globalAlpha = 0.5 + 0.5 * Math.sin(tiempo * 4 + i * 2);
      lapiz.fillStyle = "#ffffff";
      lapiz.beginPath();
      lapiz.arc(brilloX, brilloY, Math.max(1.5, ancho * 0.15), 0, Math.PI * 2);
      lapiz.fill();
    }

  } else if (idSkin === "arcoiris") {
    // Arcoíris: los colores del arcoíris recorren la paleta todo el rato.
    // "hsl" es una forma de escribir colores: el primer número (0 a 360) es el color del arcoíris.
    const giro = tiempo * 120; // cuánto avanzaron los colores
    const degradado = lapiz.createLinearGradient(0, y, 0, y + alto);
    for (let i = 0; i <= 6; i++) {
      degradado.addColorStop(i / 6, "hsl(" + ((giro + i * 60) % 360) + ", 100%, 60%)");
    }
    lapiz.fillStyle = degradado;
    lapiz.shadowColor = "hsl(" + (giro % 360) + ", 100%, 60%)";
    lapiz.shadowBlur = 20;
    lapiz.fill();

  } else if (idSkin === "electricidad") {
    // Electricidad: un centro blanco-celeste muy brillante, y rayitos que chispean alrededor
    const degradado = lapiz.createLinearGradient(x, 0, x + ancho, 0);
    degradado.addColorStop(0, "#2b3cff");
    degradado.addColorStop(0.5, "#e8fdff");
    degradado.addColorStop(1, "#2b3cff");
    lapiz.fillStyle = degradado;
    lapiz.shadowColor = "#7df9ff";
    lapiz.shadowBlur = 15 + 10 * azarFijo(Math.floor(tiempo * 20)); // el brillo parpadea
    lapiz.fill();

    // Los rayos cambian 12 veces por segundo
    const chispa = Math.floor(tiempo * 12);
    lapiz.strokeStyle = "#d8fbff";
    lapiz.lineWidth = 1.5;
    lapiz.lineJoin = "round";
    lapiz.shadowColor = "#7df9ff";
    lapiz.shadowBlur = 8;
    for (let r = 0; r < 3; r++) {
      const semilla = chispa * 10 + r;
      // Cada rayo sale de un costado de la paleta (izquierdo o derecho), a una altura al azar
      const lado = azarFijo(semilla) < 0.5 ? -1 : 1;
      let puntoX = x + ancho / 2 + lado * ancho / 2;
      let puntoY = y + alto * azarFijo(semilla + 0.5);
      lapiz.beginPath();
      lapiz.moveTo(puntoX, puntoY);
      // Y se aleja en zigzag: 4 tramitos
      for (let t = 1; t <= 4; t++) {
        puntoX = puntoX + lado * (2 + 4 * azarFijo(semilla + t));
        puntoY = puntoY + (azarFijo(semilla + t + 0.3) - 0.5) * 14;
        lapiz.lineTo(puntoX, puntoY);
      }
      lapiz.stroke();
    }

  } else if (idSkin === "galaxia") {
    // Galaxia: morado oscuro con una nube rosada, y estrellitas que flotan por dentro
    const degradado = lapiz.createLinearGradient(0, y, 0, y + alto);
    degradado.addColorStop(0, "#3a0f7a");
    degradado.addColorStop(0.45, "#0d0b33");
    degradado.addColorStop(0.7, "#7a1f8f");
    degradado.addColorStop(1, "#1a0b4a");
    lapiz.fillStyle = degradado;
    lapiz.shadowColor = "#b46bff";
    lapiz.shadowBlur = 20;
    lapiz.fill();
    lapiz.shadowBlur = 0;
    lapiz.clip();
    const colores = ["#ffffff", "#ffffff", "#ffb8f0", "#9feaff"]; // casi todas blancas
    for (let i = 0; i < 12; i++) {
      // Cada estrella baja despacito (15 por segundo) y vuelve a empezar arriba
      const estrellaX = x + ancho * (0.15 + 0.7 * azarFijo(i + 1));
      const estrellaY = y + ((azarFijo(i + 7) * alto + tiempo * 15) % alto);
      lapiz.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(tiempo * 2 + i)); // titilan
      lapiz.fillStyle = colores[i % colores.length];
      lapiz.beginPath();
      lapiz.arc(estrellaX, estrellaY, i % 4 === 0 ? 1.6 : 1, 0, Math.PI * 2);
      lapiz.fill();
    }

  } else if (idSkin === "lava") {
    // Lava: roja y naranja, con manchas amarillas que se mueven por dentro y gotas que caen
    lapiz.save(); // este "save" es solo para el recorte del cuerpo (las gotas van por fuera)
    const degradado = lapiz.createLinearGradient(x, 0, x + ancho, 0);
    degradado.addColorStop(0, "#6b0000");
    degradado.addColorStop(0.5, "#ff4a00");
    degradado.addColorStop(1, "#6b0000");
    lapiz.fillStyle = degradado;
    lapiz.shadowColor = "#ff4a00";
    lapiz.shadowBlur = 22;
    lapiz.fill();
    lapiz.shadowBlur = 0;
    lapiz.clip();
    for (let i = 0; i < 5; i++) {
      // Manchas de lava caliente, que bajan lento y laten
      const manchaY = y + ((azarFijo(i + 3) * alto + tiempo * 12) % alto);
      lapiz.globalAlpha = 0.5 + 0.4 * Math.sin(tiempo * 3 + i * 1.7);
      lapiz.fillStyle = "#ffd000";
      lapiz.beginPath();
      lapiz.ellipse(x + ancho / 2, manchaY, ancho * 0.3, ancho * 0.7, 0, 0, Math.PI * 2);
      lapiz.fill();
    }
    lapiz.restore(); // sacamos el recorte: las gotas se dibujan fuera de la paleta

    // Las gotas: 4, cada una a su ritmo. Primero se forma colgando y después cae.
    // "Abajo" es hacia abajo en la cancha; en la tienda (acostada) es hacia el costado izquierdo.
    for (let i = 0; i < 4; i++) {
      const fase = (tiempo / 1.4 + i * 0.27) % 1; // de 0 a 1, cada 1,4 segundos
      let origenX, origenY, abajoX, abajoY;
      if (acostada) {
        // En la tienda: salen del costado de abajo (que en el dibujito es el izquierdo)
        origenX = x;
        origenY = y + alto * (0.2 + 0.2 * i);
        abajoX = -1;
        abajoY = 0;
      } else {
        // En la cancha: 3 caen por los costados y 1 de la punta de abajo
        if (i === 3) {
          origenX = x + ancho / 2;
          origenY = y + alto;
        } else {
          origenX = x + (i % 2 === 0 ? -1 : ancho + 1);
          origenY = y + alto * (0.3 + 0.25 * i);
        }
        abajoX = 0;
        abajoY = 1;
      }
      let distancia, radio, color;
      if (fase < 0.35) {
        // Se está formando: crece pegada a la paleta
        const crece = fase / 0.35;
        radio = 1.2 + 2.3 * crece;
        distancia = radio * 0.6;
        color = "#ffb000";
        lapiz.globalAlpha = 1;
      } else {
        // Cae cada vez más rápido, se achica y se enfría (de naranja a rojo oscuro)
        const cae = (fase - 0.35) / 0.65;
        distancia = 2 + cae * cae * (acostada ? 28 : 60);
        radio = 3.5 * (1 - cae * 0.6);
        color = cae < 0.5 ? "#ff6a00" : "#b01000";
        lapiz.globalAlpha = 1 - cae;
      }
      lapiz.fillStyle = color;
      lapiz.shadowColor = "#ff4a00";
      lapiz.shadowBlur = 8;
      lapiz.beginPath();
      lapiz.arc(origenX + abajoX * distancia, origenY + abajoY * distancia, radio, 0, Math.PI * 2);
      lapiz.fill();
    }

  } else {
    // Las de un solo color: Celeste (la de siempre) y Rojo (la del jugador 2)
    let color = COLOR_JUGADOR;
    if (idSkin === "rojo") {
      color = COLOR_ROJO;
    }
    lapiz.fillStyle = color;
    lapiz.shadowColor = color;
    lapiz.shadowBlur = 20;
    lapiz.fill();
  }

  lapiz.restore(); // dejamos el lápiz como estaba
}

// Dibuja la estela de la pelota principal, con la skin de pelota elegida
function dibujarEstela() {
  dibujarSkinEstela(pincel, skinPuesta.pelota, estela, pelota.radio, performance.now() / 1000);
}

// Dibuja una pelota ("bola" es cuál: la principal o la extra), con la skin de pelota elegida
function dibujarPelota(bola) {
  dibujarSkinPelota(pincel, skinPuesta.pelota, bola.x, bola.y, bola.radio, performance.now() / 1000);
}

// ---------- Skins de pelota ----------

// Dibuja la estela: "puntos" son las últimas posiciones de la pelota (la más vieja primero)
function dibujarSkinEstela(lapiz, idSkin, puntos, radio, tiempo) {
  lapiz.save();

  if (idSkin === "cometa") {
    // Cometa: una cola larga (las 24 posiciones) que se afina y se apaga hacia atrás.
    // La dibujamos como rayitas gruesas entre cada posición y la siguiente.
    lapiz.lineCap = "round"; // puntas redondas, para que las rayitas se junten sin cortes
    for (let i = 1; i < puntos.length; i++) {
      const parte = i / puntos.length; // de casi 0 (atrás) a 1 (junto a la pelota)
      lapiz.strokeStyle = "rgba(150, 240, 255, " + parte * 0.7 + ")";
      lapiz.lineWidth = radio * 2 * parte;
      lapiz.beginPath();
      lapiz.moveTo(puntos[i - 1].x, puntos[i - 1].y);
      lapiz.lineTo(puntos[i].x, puntos[i].y);
      lapiz.stroke();
    }
    lapiz.restore();
    return;
  }

  // Las demás usan solo las últimas 12 posiciones
  const ultimos = puntos.slice(-12);

  if (idSkin === "fuego") {
    // Fuego: llamas que suben y parpadean. Las nuevas son amarillas; las viejas, rojas.
    // "lighter" hace que los colores que se juntan se sumen y brillen más (como el fuego).
    lapiz.globalCompositeOperation = "lighter";
    const parpadeo = Math.floor(tiempo * 15); // las llamas cambian 15 veces por segundo
    for (let i = 0; i < ultimos.length; i++) {
      const parte = (i + 1) / ultimos.length;
      const azar = azarFijo(i * 3.7 + parpadeo);
      let color = "#c81e00";            // rojo (lo más viejo)
      if (parte > 0.66) {
        color = "#ffd23f";              // amarillo (lo más nuevo)
      } else if (parte > 0.33) {
        color = "#ff7a00";              // naranja
      }
      lapiz.globalAlpha = parte * 0.55;
      lapiz.fillStyle = color;
      lapiz.beginPath();
      lapiz.arc(
        ultimos[i].x + (azar - 0.5) * 5,           // se mueve un poco de lado a lado
        ultimos[i].y - (1 - parte) * radio * 1.5,  // y sube (las llamas van hacia arriba)
        radio * parte * (0.8 + 0.5 * azar), 0, Math.PI * 2);
      lapiz.fill();
    }
    lapiz.restore();
    return;
  }

  for (let i = 0; i < ultimos.length; i++) {
    // "parte" va de casi 0 (la posición más vieja) a 1 (la más nueva)
    const parte = (i + 1) / ultimos.length;
    const punto = ultimos[i];
    lapiz.globalAlpha = parte * 0.4; // las viejas son más transparentes

    if (idSkin === "pixel") {
      // Cuadraditos, puestos en una grilla de 4 en 4 (como en los juegos antiguos)
      const lado = Math.max(2, Math.round(radio * 2 * parte / 2) * 2);
      lapiz.fillStyle = "#ffffff";
      lapiz.fillRect(Math.round(punto.x / 4) * 4 - lado / 2, Math.round(punto.y / 4) * 4 - lado / 2, lado, lado);
    } else if (idSkin === "estrella") {
      // Polvo de estrellas: puntitos dorados que titilan
      lapiz.globalAlpha = parte * (0.4 + 0.4 * Math.abs(Math.sin(tiempo * 10 + i)));
      lapiz.fillStyle = "#fff3b0";
      lapiz.beginPath();
      lapiz.arc(punto.x, punto.y, 1 + radio * 0.3 * parte, 0, Math.PI * 2);
      lapiz.fill();
    } else if (idSkin === "agua") {
      // Agua: gotitas celestes, chicas y transparentes
      lapiz.globalAlpha = parte * 0.5;
      lapiz.fillStyle = "#9fdcff";
      lapiz.beginPath();
      lapiz.arc(punto.x, punto.y, radio * 0.45 * parte, 0, Math.PI * 2);
      lapiz.fill();
    } else {
      // Clásica y Planeta: círculos que se achican (amarillos o celestes)
      lapiz.fillStyle = idSkin === "planeta" ? "#6fd3ff" : COLOR_PELOTA;
      if (idSkin === "planeta") {
        lapiz.globalAlpha = parte * 0.25;
      }
      lapiz.beginPath();
      lapiz.arc(punto.x, punto.y, radio * parte, 0, Math.PI * 2);
      lapiz.fill();
    }
  }
  lapiz.restore();
}

// ---------- Los charcos de la pelota de Agua ----------
// Cada vez que la pelota de agua rebota en un borde o en una paleta, deja un charco:
// ondas que se agrandan y gotitas que saltan. El charco se queda donde fue el rebote
// por un ratito (DURACION_CHARCO), aunque la pelota siga su camino.

const DURACION_CHARCO = 0.6; // segundos
let charcos = [];

// Anota un charco nuevo en (x, y). (haciaX, haciaY) es hacia dónde "salpica":
// desde el borde de arriba es hacia abajo (0, 1); desde mi paleta, hacia la derecha (1, 0)…
function crearCharco(x, y, haciaX, haciaY) {
  if (skinPuesta.pelota !== "agua") {
    return; // solo la pelota de agua hace charcos
  }
  charcos.push({ x: x, y: y, haciaX: haciaX, haciaY: haciaY, inicio: performance.now() / 1000 });
}

// Dibuja un charco según cuánto tiempo lleva ("ahora" en segundos)
function dibujarUnCharco(lapiz, charco, ahora) {
  const avance = (ahora - charco.inicio) / DURACION_CHARCO; // de 0 (recién) a 1 (se acabó)
  if (avance < 0 || avance > 1) {
    return;
  }
  lapiz.save();

  // Las ondas: dos óvalos que se agrandan y se borran, aplastados contra el borde
  lapiz.translate(charco.x, charco.y);
  if (charco.haciaX !== 0) {
    lapiz.rotate(Math.PI / 2); // en las paletas (que son paradas), el óvalo va parado
  }
  lapiz.strokeStyle = "#9fdcff";
  lapiz.lineWidth = 2;
  for (let onda = 0; onda < 2; onda++) {
    const crece = avance - onda * 0.25; // la segunda onda sale un poquito después
    if (crece > 0) {
      lapiz.globalAlpha = (1 - crece) * 0.8;
      lapiz.beginPath();
      lapiz.ellipse(0, 0, 5 + crece * 28, 2 + crece * 8, 0, 0, Math.PI * 2);
      lapiz.stroke();
    }
  }
  lapiz.restore();

  // Las gotitas: 6 que saltan hacia afuera del borde y después caen (con gravedad)
  lapiz.save();
  lapiz.fillStyle = "#c8ecff";
  lapiz.globalAlpha = 1 - avance;
  const t = avance * DURACION_CHARCO; // segundos desde el rebote
  const anguloBase = Math.atan2(charco.haciaY, charco.haciaX); // hacia dónde salpica
  for (let i = 0; i < 6; i++) {
    const angulo = anguloBase + (azarFijo(charco.inicio + i) - 0.5) * 2.2; // abiertas en abanico
    const rapidez = 70 + 90 * azarFijo(charco.inicio + i + 0.5);
    const gotaX = charco.x + Math.cos(angulo) * rapidez * t;
    const gotaY = charco.y + Math.sin(angulo) * rapidez * t + 0.5 * 500 * t * t; // 500 = gravedad
    lapiz.beginPath();
    lapiz.arc(gotaX, gotaY, 2, 0, Math.PI * 2);
    lapiz.fill();
  }
  lapiz.restore();
}

// Dibuja todos los charcos y borra los que ya terminaron
function dibujarCharcos() {
  const ahora = performance.now() / 1000;
  charcos = charcos.filter(function (charco) {
    return ahora - charco.inicio < DURACION_CHARCO;
  });
  charcos.forEach(function (charco) {
    dibujarUnCharco(pincel, charco, ahora);
  });
}

// Dibuja la pelota con su skin, con el centro en (x, y)
function dibujarSkinPelota(lapiz, idSkin, x, y, radio, tiempo) {
  lapiz.save();

  if (idSkin === "pixel") {
    // Pixel: un cuadrado blanco, con una sombrita gris abajo a la derecha (como 8 bits)
    lapiz.shadowColor = "#ffffff";
    lapiz.shadowBlur = 12;
    lapiz.fillStyle = "#ffffff";
    lapiz.fillRect(x - radio, y - radio, radio * 2, radio * 2);
    lapiz.shadowBlur = 0;
    lapiz.fillStyle = "#b8c4e0";
    lapiz.fillRect(x, y, radio, radio);

  } else if (idSkin === "estrella") {
    // Estrella: una estrella dorada de 5 puntas que gira
    lapiz.translate(x, y);
    lapiz.rotate(tiempo * 3); // da vueltas
    const afuera = radio * 1.4;  // qué tan lejos llegan las puntas
    const adentro = afuera * 0.45;
    lapiz.beginPath();
    for (let i = 0; i < 10; i++) {
      // 10 vértices: uno en la punta, otro hacia adentro, otro en la punta…
      const distancia = i % 2 === 0 ? afuera : adentro;
      const angulo = (i * Math.PI) / 5 - Math.PI / 2;
      lapiz.lineTo(Math.cos(angulo) * distancia, Math.sin(angulo) * distancia);
    }
    lapiz.closePath();
    lapiz.fillStyle = "#ffe14d";
    lapiz.shadowColor = "#ffcf3d";
    lapiz.shadowBlur = 18;
    lapiz.fill();
    lapiz.shadowBlur = 0;
    lapiz.fillStyle = "#fffbe0"; // un brillo blanco al centro
    lapiz.beginPath();
    lapiz.arc(0, 0, radio * 0.3, 0, Math.PI * 2);
    lapiz.fill();

  } else if (idSkin === "planeta") {
    // Planeta: una esfera azul con un anillo inclinado, como Saturno.
    // Primero la mitad de atrás del anillo, después el planeta y al final la mitad de adelante.
    lapiz.translate(x, y);
    lapiz.rotate(-0.4); // el anillo va inclinado
    lapiz.strokeStyle = "#ffcf8a";
    lapiz.lineWidth = Math.max(1.5, radio * 0.3);
    lapiz.beginPath();
    lapiz.ellipse(0, 0, radio * 1.9, radio * 0.55, 0, Math.PI, Math.PI * 2); // la mitad de atrás
    lapiz.stroke();
    // El planeta: un degradado redondo, de celeste claro (donde le da la luz) a azul oscuro
    const degradado = lapiz.createRadialGradient(-radio * 0.4, -radio * 0.4, radio * 0.1, 0, 0, radio);
    degradado.addColorStop(0, "#c8f4ff");
    degradado.addColorStop(0.5, "#4fa8ff");
    degradado.addColorStop(1, "#1c3c9a");
    lapiz.fillStyle = degradado;
    lapiz.shadowColor = "#4fa8ff";
    lapiz.shadowBlur = 15;
    lapiz.beginPath();
    lapiz.arc(0, 0, radio, 0, Math.PI * 2);
    lapiz.fill();
    lapiz.shadowBlur = 0;
    lapiz.beginPath();
    lapiz.ellipse(0, 0, radio * 1.9, radio * 0.55, 0, 0, Math.PI); // la mitad de adelante
    lapiz.stroke();

  } else if (idSkin === "cometa") {
    // Cometa: una cabeza blanca muy brillante, con brillo celeste
    lapiz.fillStyle = "#ffffff";
    lapiz.shadowColor = "#7df9ff";
    lapiz.shadowBlur = 25;
    lapiz.beginPath();
    lapiz.arc(x, y, radio, 0, Math.PI * 2);
    lapiz.fill();

  } else if (idSkin === "fuego") {
    // Fuego: una bola de fuego, blanca-amarilla al centro y roja en el borde, que parpadea
    const tamano = radio * (1 + 0.12 * Math.sin(tiempo * 25)); // late rápido, como una llama
    const degradado = lapiz.createRadialGradient(x, y, 0, x, y, tamano);
    degradado.addColorStop(0, "#fffbe0");
    degradado.addColorStop(0.35, "#ffd23f");
    degradado.addColorStop(0.75, "#ff7a00");
    degradado.addColorStop(1, "#d42000");
    lapiz.fillStyle = degradado;
    lapiz.shadowColor = "#ff6a00";
    lapiz.shadowBlur = 25;
    lapiz.beginPath();
    lapiz.arc(x, y, tamano, 0, Math.PI * 2);
    lapiz.fill();

  } else if (idSkin === "agua") {
    // Agua: una gota redonda, azul y un poco transparente, con un brillo blanco
    const degradado = lapiz.createRadialGradient(x - radio * 0.3, y - radio * 0.3, 0, x, y, radio);
    degradado.addColorStop(0, "rgba(230, 250, 255, 0.95)");
    degradado.addColorStop(0.6, "rgba(90, 180, 255, 0.75)");
    degradado.addColorStop(1, "rgba(30, 110, 230, 0.85)");
    lapiz.fillStyle = degradado;
    lapiz.shadowColor = "#4fb4ff";
    lapiz.shadowBlur = 15;
    lapiz.beginPath();
    lapiz.arc(x, y, radio, 0, Math.PI * 2);
    lapiz.fill();
    lapiz.shadowBlur = 0;
    lapiz.strokeStyle = "rgba(220, 245, 255, 0.8)"; // el borde, como la superficie del agua
    lapiz.lineWidth = 1;
    lapiz.stroke();
    lapiz.fillStyle = "#ffffff";                     // el brillito
    lapiz.beginPath();
    lapiz.arc(x - radio * 0.35, y - radio * 0.4, radio * 0.22, 0, Math.PI * 2);
    lapiz.fill();

  } else {
    // Clásica: la pelota amarilla de siempre
    lapiz.fillStyle = COLOR_PELOTA;
    lapiz.shadowColor = COLOR_PELOTA;
    lapiz.shadowBlur = 20;
    lapiz.beginPath();
    lapiz.arc(x, y, radio, 0, Math.PI * 2); // un círculo completo
    lapiz.fill();
  }

  lapiz.restore();
}

// Escribe los puntajes arriba, cada uno del color de su jugador
function dibujarPuntajes() {
  pincel.font = "bold 64px 'Trebuchet MS', Arial, sans-serif";
  pincel.textAlign = "center";
  pincel.textBaseline = "top";

  pincel.fillStyle = COLOR_JUGADOR;
  pincel.fillText(jugador.puntos, ANCHO / 4, 24);         // a la izquierda

  pincel.fillStyle = colorDerecha;
  pincel.fillText(computadora.puntos, (ANCHO * 3) / 4, 24); // a la derecha
}

// Un velo oscuro y transparente sobre la cancha, para que el menú se lea bien
// (el menú en sí son botones de HTML, puestos encima de la cancha)
function dibujarVelo() {
  pincel.fillStyle = "rgba(3, 5, 13, 0.7)";
  pincel.fillRect(0, 0, ANCHO, ALTO);
}

// Dibuja todo el juego, en orden: lo primero queda atrás
function dibujar() {
  dibujarFondo();
  dibujarLineaCentro();
  dibujarPuntajes();
  dibujarEfectos();  // el efecto de cada paleta, debajo de su puntaje
  dibujarMurallas();
  dibujarBurbujas(); // las burbujas van antes, para que queden detrás de las paletas y la pelota
  // Las paletas: la celeste con tu skin; la de la derecha, con la skin del jugador 2 si es Rojo,
  // o rosada de siempre si es la computadora
  const tiempo = performance.now() / 1000; // en segundos, para las animaciones de las skins
  dibujarSkinPaleta(pincel, skinPuesta.paleta, jugador.x, jugador.y, ANCHO_PALETA, jugador.alto, tiempo);
  if (modo === "dos") {
    dibujarSkinPaleta(pincel, skinPuesta.paleta2, computadora.x, computadora.y, ANCHO_PALETA, computadora.alto, tiempo);
  } else {
    dibujarPaleta(computadora, colorDerecha);
  }
  dibujarCharcos(); // los charcos de la pelota de agua (si hay)
  dibujarEstela(); // la estela va antes, para que quede detrás de la pelota
  dibujarPelota(pelota);
  if (pelotaExtra !== null) {
    dibujarPelota(pelotaExtra); // la segunda pelota, si hay una en la cancha
  }

  // Si estamos en el menú o en pausa, oscurecemos la cancha
  if (!jugando || enPausa) {
    dibujarVelo();
  }
}

// ---------- Menú y dificultad ----------

const menu = document.getElementById("menu");

// Empieza un partido contra la computadora, con la dificultad elegida ("facil", "normal" o "dificil")
function empezar(nombreDificultad) {
  modo = "computadora";
  colorDerecha = COLOR_COMPUTADORA; // la computadora juega con rosado
  dificultad = DIFICULTADES[nombreDificultad];
  console.log("Contra la computadora, dificultad:", nombreDificultad);
  empezarPartido();
}

// Empieza un partido de 2 jugadores: Celeste contra Rojo
function empezarDosJugadores() {
  modo = "dos";
  colorDerecha = COLOR_ROJO; // la paleta de la derecha pasa a ser roja
  console.log("Modo 2 jugadores");
  empezarPartido();
}

// Lo que se hace al empezar cualquier partido, en los dos modos
function empezarPartido() {
  prepararSonido(); // aprovechamos el clic del jugador para prender el sonido

  // Todo vuelve a cero
  jugador.puntos = 0;
  computadora.puntos = 0;
  reiniciarPelota(1);
  reiniciarBurbujas();
  monedasDelPartido = 0; // las monedas ganadas en este partido empiezan en cero

  menu.style.display = "none";       // escondemos el menú
  botonPausa.style.display = "flex"; // y mostramos el botón de pausa
  jugando = true;

  pasoActual = 0;  // la música empieza desde el principio de la canción
  empezarMusica();
}

const menuTitulo = document.getElementById("menu-titulo");
const menuTexto = document.getElementById("menu-texto");

// Revisa si alguien llegó a los puntos para ganar
function revisarFinDelPartido() {
  // Si el partido ya terminó, no hacemos nada. Así, si las dos pelotas salen en el mismo
  // instante, el partido no "termina dos veces" (ni se paga dos veces el premio)
  if (!jugando) {
    return;
  }
  if (jugador.puntos >= PUNTOS_PARA_GANAR) {
    terminarPartido(true);  // gané yo
  } else if (computadora.puntos >= PUNTOS_PARA_GANAR) {
    terminarPartido(false); // ganó la computadora
  }
}

// Detiene el juego y muestra el menú con el resultado.
// "gane" es true si ganó la paleta celeste (izquierda) y false si ganó la de la derecha.
function terminarPartido(gane) {
  jugando = false;
  burbujas = [];   // sin partido, no quedan burbujas en la cancha
  pelotaExtra = null;
  reventones = [];
  dejarPaletaNormal(jugador);     // las paletas vuelven a ser normales
  dejarPaletaNormal(computadora);
  detenerMusica();
  botonPausa.style.display = "none"; // sin partido, no hay nada que pausar

  // El título dice quién ganó, con el color del ganador
  let color;
  if (gane) {
    color = COLOR_JUGADOR;
    if (modo === "dos") {
      menuTitulo.textContent = "¡Ganó Celeste!";
    } else {
      menuTitulo.textContent = "¡Ganaste!";
    }
  } else {
    color = colorDerecha;
    if (modo === "dos") {
      menuTitulo.textContent = "¡Ganó Rojo!";
    } else {
      menuTitulo.textContent = "Perdiste";
    }
  }
  menuTitulo.style.color = color;
  menuTitulo.style.textShadow = "0 0 2.5cqw " + color; // brillo de neón del mismo color

  // Contra la computadora, si ganaste te llevas el premio de la dificultad
  if (gane && modo === "computadora") {
    ganarMonedas(dificultad.premio);
  }

  // El resultado final, las monedas ganadas y la invitación a jugar de nuevo
  let textoMonedas = "";
  if (modo === "computadora") {
    textoMonedas = " · Ganaste 🪙 " + monedasDelPartido;
  }
  menuTexto.textContent = "Resultado: " + jugador.puntos + " - " + computadora.puntos +
    textoMonedas + ". Elige cómo jugar de nuevo";

  menu.style.display = ""; // volvemos a mostrar el menú

  // Con Enter se juega de nuevo en el mismo modo: Normal, o 2 jugadores
  if (modo === "dos") {
    document.getElementById("boton-dos").focus();
  } else {
    document.getElementById("boton-normal").focus();
  }
}

// Cada botón empieza el partido con su dificultad
document.getElementById("boton-facil").addEventListener("click", function () {
  empezar("facil");
});
document.getElementById("boton-normal").addEventListener("click", function () {
  empezar("normal");
});
document.getElementById("boton-dificil").addEventListener("click", function () {
  empezar("dificil");
});
document.getElementById("boton-imposible").addEventListener("click", function () {
  empezar("imposible");
});
document.getElementById("boton-dos").addEventListener("click", empezarDosJugadores);

// ---------- Pausa y menú de opciones ----------

const menuPausa = document.getElementById("menu-pausa");
const botonPausa = document.getElementById("boton-pausa");

// Congela el partido y muestra el menú de opciones
function pausar() {
  if (!jugando || enPausa) {
    return; // solo se puede pausar durante un partido, y si no está ya en pausa
  }
  enPausa = true;
  detenerMusica();                   // en pausa, la música se calla
  menuPausa.style.display = "flex";  // mostramos el menú de pausa
  botonPausa.style.display = "none"; // escondemos el botón ⏸ (ya estamos en pausa)
  document.getElementById("boton-continuar").focus(); // con Enter se sigue jugando
}

// Sigue el partido justo donde quedó
function continuar() {
  enPausa = false;
  empezarMusica(); // la música sigue desde donde quedó
  menuPausa.style.display = "none";
  botonPausa.style.display = "flex";
  document.activeElement.blur(); // ningún botón queda "seleccionado"
}

// Deja el partido y vuelve a la pantalla de dificultades
function volverAlInicio() {
  enPausa = false;
  jugando = false;
  burbujas = [];
  pelotaExtra = null;
  reventones = [];
  dejarPaletaNormal(jugador);     // las paletas vuelven a ser normales
  dejarPaletaNormal(computadora);
  detenerMusica();
  menuPausa.style.display = "none";
  botonPausa.style.display = "none";

  // La cancha vuelve a como estaba al abrir el juego
  jugador.puntos = 0;
  computadora.puntos = 0;
  reiniciarPelota(1);

  // El menú de inicio vuelve a su texto original (por si decía "¡Ganaste!" o "Perdiste")
  menuTitulo.textContent = "Rebote Neón";
  menuTitulo.style.color = "";      // "" = vuelve al color que dice style.css
  menuTitulo.style.textShadow = "";
  menuTexto.textContent = "Elige la dificultad o juega de a dos";
  colorDerecha = COLOR_COMPUTADORA; // en el menú, la paleta de la derecha vuelve a ser rosada
  menu.style.display = "";
  document.getElementById("boton-normal").focus();
}

// Los botones
botonPausa.addEventListener("click", pausar);
document.getElementById("boton-continuar").addEventListener("click", continuar);
document.getElementById("boton-salir").addEventListener("click", volverAlInicio);
document.getElementById("boton-efectos").addEventListener("click", function () {
  cambiarEfectos(); // el mismo interruptor que el botón 🔊
});
document.getElementById("boton-musica").addEventListener("click", function () {
  cambiarMusica();  // el mismo interruptor que el botón 🎵
});

// Las teclas Esc y P ponen pausa, y si ya está en pausa, siguen jugando
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape" || evento.key === "p" || evento.key === "P") {
    // Si está abierta la tienda, Esc o P solo la cierran
    if (tiendaAbierta()) {
      cerrarTienda();
      return;
    }
    // Si está abierta la pantalla de información, Esc o P solo la cierran
    if (infoAbierta()) {
      cerrarInfo();
      return;
    }
    if (enPausa) {
      continuar();
    } else {
      pausar();
    }
  }
});

// Si cambias de pestaña, minimizas el navegador o te llaman al celular, se pone pausa sola
document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    pausar();
  }
});

// ---------- Controles: teclado (computador) ----------

// Recordamos qué teclas están apretadas en este momento:
// las flechas (arriba y abajo) y las letras W y S
const teclas = {
  arriba: false,
  abajo: false,
  w: false,
  s: false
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
  if (evento.key === "w" || evento.key === "W") { // con o sin mayúsculas
    teclas.w = true;
  }
  if (evento.key === "s" || evento.key === "S") {
    teclas.s = true;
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
  if (evento.key === "w" || evento.key === "W") {
    teclas.w = false;
  }
  if (evento.key === "s" || evento.key === "S") {
    teclas.s = false;
  }
});

// ---------- Controles: dedo (celular) ----------
// "pointer" sirve para el dedo en el celular y también para el mouse.

// Cada dedo que toca la pantalla tiene su propio número (el navegador lo llama "pointerId").
// En esta libreta anotamos qué paleta mueve cada dedo. Así, si dos personas tocan
// al mismo tiempo, cada dedo mueve su propia paleta y no se confunden.
const dedos = {};

// Decide qué paleta mueve un dedo, según dónde tocó
function paletaDondeTocaste(evento) {
  if (modo !== "dos") {
    return jugador; // contra la computadora, toda la pantalla mueve la paleta celeste
  }
  // En 2 jugadores: la mitad izquierda es de Celeste y la derecha de Rojo
  const rectangulo = cancha.getBoundingClientRect();
  const xDedo = evento.clientX - rectangulo.left;
  if (xDedo < rectangulo.width / 2) {
    return jugador;
  } else {
    return computadora;
  }
}

// Pone el centro de una paleta a la altura del dedo
function moverPaletaConDedo(paleta, evento) {
  // La cancha se ve más grande o más chica que 800 x 450,
  // así que convertimos la altura del dedo a medidas de la cancha
  const rectangulo = cancha.getBoundingClientRect();
  const yDedo = (evento.clientY - rectangulo.top) * (ALTO / rectangulo.height);
  // No la movemos de golpe: anotamos a dónde tiene que ir, y seguirDedo la lleva hasta ahí
  // con su velocidad (así los efectos "rápida" y "lenta" también funcionan en el celular)
  paleta.destinoDedo = yDedo;
}

// Lleva la paleta hacia el dedo, sin pasar de su velocidad máxima
function seguirDedo(paleta, segundos) {
  if (paleta.destinoDedo === null) {
    return; // nadie la está tocando
  }
  const centro = paleta.y + paleta.alto / 2;
  const distancia = paleta.destinoDedo - centro;
  const pasoMaximo = VELOCIDAD_DEDO * multiplicadorVelocidad(paleta) * segundos;
  if (distancia > pasoMaximo) {
    paleta.y = paleta.y + pasoMaximo;
  } else if (distancia < -pasoMaximo) {
    paleta.y = paleta.y - pasoMaximo;
  } else {
    paleta.y = paleta.y + distancia; // está cerca: llega justo
  }
  limitarPaleta(paleta);
}

// Al tocar la cancha: anotamos qué paleta mueve este dedo, y la paleta salta a su altura
cancha.addEventListener("pointerdown", function (evento) {
  const paleta = paletaDondeTocaste(evento);
  dedos[evento.pointerId] = paleta;
  cancha.setPointerCapture(evento.pointerId); // seguimos al dedo aunque salga de la cancha
  moverPaletaConDedo(paleta, evento);
  revisarDobleToque(paleta); // ¿fue un doble toque? Entonces tira la pelota guardada
});

// Al arrastrar: la paleta de ese dedo lo sigue (aunque el dedo cruce al otro lado)
cancha.addEventListener("pointermove", function (evento) {
  const paleta = dedos[evento.pointerId];
  if (paleta) { // solo si ese dedo (o el botón del mouse) está apretado
    moverPaletaConDedo(paleta, evento);
  }
});

// Al levantar el dedo: lo borramos de la libreta
function soltarDedo(evento) {
  const paleta = dedos[evento.pointerId];
  if (paleta) {
    paleta.destinoDedo = null; // la paleta se queda donde está
  }
  delete dedos[evento.pointerId];
}
cancha.addEventListener("pointerup", soltarDedo);
cancha.addEventListener("pointercancel", soltarDedo); // por ejemplo, si llega una llamada

// ---------- Sonidos ----------
// No usamos archivos: creamos los sonidos con código, con la "Web Audio API" del navegador.

// El "equipo de sonido". Los navegadores solo dejan prenderlo después de que el
// jugador toca o aprieta algo, por eso empieza apagado (null = vacío)
let audio = null;

// localStorage es una "libreta" del navegador que no se borra al cerrar la página,
// así el juego recuerda si lo dejaste en silencio la última vez.
// Algunos navegadores no dejan usarla (por ejemplo, si bloqueas las cookies) y dan error;
// "try / catch" significa "intenta esto, y si falla, haz esto otro en vez de romper el juego".

function leerDeLaLibreta(nombre) {
  try {
    return localStorage.getItem(nombre);
  } catch (error) {
    return null; // no se pudo leer: hacemos como si no hubiera nada anotado
  }
}

function anotarEnLaLibreta(nombre, valor) {
  try {
    localStorage.setItem(nombre, valor);
  } catch (error) {
    // no se pudo anotar: el silencio funciona igual, solo que no se recordará
  }
}

// ---------- Monedas ----------
// Se ganan jugando contra la computadora (en 2 jugadores no) y se guardan en la libreta,
// para gastarlas después en la tienda de skins.
// +5 por cada punto que ganas, y un premio si ganas el partido (depende de la dificultad).

// Lo que hay anotado en la libreta es texto: "Number" lo convierte en número.
// Si no hay nada anotado (la primera vez) o no se entiende, empezamos con 0.
let monedas = Number(leerDeLaLibreta("monedas"));
if (!(monedas >= 0)) {
  monedas = 0;
}
const MONEDAS_POR_PUNTO = 5; // cuántas monedas da cada punto que le ganas a la computadora
let monedasDelPartido = 0; // las ganadas en el partido de ahora, para mostrarlas al final

const monedasNumero = document.getElementById("monedas-numero");

// Suma monedas, las anota en la libreta y actualiza el número del menú
function ganarMonedas(cuantas) {
  monedas = monedas + cuantas;
  monedasDelPartido = monedasDelPartido + cuantas;
  anotarEnLaLibreta("monedas", monedas);
  mostrarMonedas();
}

// Pone el número de monedas en el menú de inicio y en la tienda
function mostrarMonedas() {
  monedasNumero.textContent = monedas;
  document.getElementById("tienda-monedas-numero").textContent = monedas;
}

mostrarMonedas(); // al abrir el juego, mostramos las que había

// Hay dos interruptores separados: uno para los efectos de sonido y otro para la música.
// Cada uno se anota en la libreta, así el juego los recuerda la próxima vez.
// (Los efectos se anotan con el nombre "silencio", el mismo de antes, para no olvidar
// lo que ya habías elegido.)
let sinEfectos = leerDeLaLibreta("silencio") === "si";
let sinMusica = leerDeLaLibreta("musica") === "no";

const botonSonido = document.getElementById("boton-sonido");               // 🔊 de arriba
const botonEfectos = document.getElementById("boton-efectos");             // el del menú de pausa
const botonMusicaArriba = document.getElementById("boton-musica-arriba");  // 🎵 de arriba
const botonMusica = document.getElementById("boton-musica");               // el del menú de pausa

// Pone en los botones lo que corresponde, según cómo estén los dos interruptores
function actualizarBotonSonido() {
  // Efectos: 🔊 / "Sí" prendidos, 🔇 / "No" apagados
  if (sinEfectos) {
    botonSonido.textContent = "🔇";
    botonSonido.setAttribute("aria-label", "Prender efectos de sonido"); // para lectores de pantalla
    botonEfectos.textContent = "Efectos de sonido: No";
  } else {
    botonSonido.textContent = "🔊";
    botonSonido.setAttribute("aria-label", "Apagar efectos de sonido");
    botonEfectos.textContent = "Efectos de sonido: Sí";
  }

  // Música: 🎵 normal / "Sí" prendida; 🎵 débil y tachada / "No" apagada.
  // classList.toggle pone la clase "apagado" (ver style.css) si sinMusica es true, y la saca si no
  botonMusicaArriba.classList.toggle("apagado", sinMusica);
  if (sinMusica) {
    botonMusicaArriba.setAttribute("aria-label", "Prender música");
    botonMusica.textContent = "Música: No";
  } else {
    botonMusicaArriba.setAttribute("aria-label", "Apagar música");
    botonMusica.textContent = "Música: Sí";
  }
}

// Prende o apaga los efectos de sonido
function cambiarEfectos() {
  sinEfectos = !sinEfectos; // "!" da vuelta el valor: true pasa a false y false a true
  if (sinEfectos) {
    anotarEnLaLibreta("silencio", "si"); // lo anotamos en la libreta del navegador
  } else {
    anotarEnLaLibreta("silencio", "no");
  }
  actualizarBotonSonido();
}

// Prende o apaga la música
function cambiarMusica() {
  sinMusica = !sinMusica;
  if (sinMusica) {
    anotarEnLaLibreta("musica", "no");
  } else {
    anotarEnLaLibreta("musica", "si");
  }
  actualizarBotonSonido();
}

// Al hacer clic o tocar los botones de arriba
botonSonido.addEventListener("click", function () {
  cambiarEfectos();
  botonSonido.blur(); // le quitamos la "atención" al botón, para que la barra espaciadora no lo vuelva a apretar
});
botonMusicaArriba.addEventListener("click", function () {
  cambiarMusica();
  botonMusicaArriba.blur();
});

// Teclas: M (de "música") y E (de "efectos")
document.addEventListener("keydown", function (evento) {
  if (evento.key === "m" || evento.key === "M") {
    cambiarMusica();
  }
  if (evento.key === "e" || evento.key === "E") {
    cambiarEfectos();
  }
});

actualizarBotonSonido(); // al abrir el juego, mostramos el dibujo correcto

// Prende el equipo de sonido (se llama al apretar un botón del menú)
function prepararSonido() {
  if (audio === null) {
    // webkitAudioContext es el nombre antiguo, para iPhones viejos
    const EquipoDeSonido = window.AudioContext || window.webkitAudioContext;
    audio = new EquipoDeSonido();
    prepararMusica(); // y de paso preparamos lo que necesita la música
  }
  audio.resume(); // por si el navegador lo había pausado
}

// Toca un sonido que se desliza de una nota a otra (así suenan los láseres de ciencia ficción).
// Recibe una "ficha" con estos datos:
// - tipo: la forma de la onda, que cambia el "color" del sonido:
//     "sine" = suave y limpio, "triangle" = un poco más brillante, "sawtooth" = áspero, como zumbido
// - desde: la nota con que empieza (más alto = más agudo; 440 es la nota La)
// - hasta: la nota con que termina (si es más alta que "desde", el sonido sube; si no, baja)
// - duracion: cuántos segundos dura
// - espera: cuántos segundos esperar antes de tocarlo (para juntar varios sonidos)
// - volumen: entre 0 (mudo) y 1 (muy fuerte)
function tocarSonido(ficha) {
  if (audio === null || sinEfectos) {
    return; // si el sonido no está prendido o los efectos están apagados, no hacemos nada
  }

  const inicio = audio.currentTime + ficha.espera;
  const fin = inicio + ficha.duracion;

  // El oscilador "vibra" y produce el sonido
  const oscilador = audio.createOscillator();
  oscilador.type = ficha.tipo;

  // La nota se desliza desde "desde" hasta "hasta" durante el sonido
  oscilador.frequency.setValueAtTime(ficha.desde, inicio);
  oscilador.frequency.exponentialRampToValueAtTime(ficha.hasta, fin);

  // La perilla de volumen: sube muy rápido (para que no "chasquee") y se apaga suavemente
  const perillaVolumen = audio.createGain();
  perillaVolumen.gain.setValueAtTime(0.001, inicio);
  perillaVolumen.gain.exponentialRampToValueAtTime(ficha.volumen, inicio + 0.01);
  perillaVolumen.gain.exponentialRampToValueAtTime(0.001, fin);

  // Conectamos: oscilador → perilla de volumen → parlantes
  oscilador.connect(perillaVolumen);
  perillaVolumen.connect(audio.destination);

  oscilador.start(inicio);
  oscilador.stop(fin);
}

// Toca un sonido y después su eco: el mismo sonido, un poquito más tarde y más bajito.
// El eco da la sensación de estar en un lugar grande, como una nave espacial.
function tocarConEco(ficha) {
  tocarSonido(ficha);
  tocarSonido({
    tipo: ficha.tipo,
    desde: ficha.desde,
    hasta: ficha.hasta,
    duracion: ficha.duracion,
    espera: ficha.espera + 0.09, // 9 centésimas de segundo después
    volumen: ficha.volumen * 0.3 // con menos de un tercio del volumen
  });
}

// ---- Los sonidos del juego ----

// Rebote en una paleta: un disparo láser "piu", que cae de agudo a grave
function sonidoPaleta() {
  tocarConEco({ tipo: "triangle", desde: 1500, hasta: 300, duracion: 0.12, espera: 0, volumen: 0.2 });
}

// Rebote en el techo o el suelo: una burbuja electrónica "blup", corta y suave, que sube
function sonidoPared() {
  tocarSonido({ tipo: "sine", desde: 250, hasta: 700, duracion: 0.07, espera: 0, volumen: 0.15 });
}

// Gano un punto: algo que se "carga", sube y brilla (como cuando agarras un poder)
function sonidoPuntoMio() {
  tocarConEco({ tipo: "sine", desde: 300, hasta: 1200, duracion: 0.25, espera: 0, volumen: 0.18 });
  tocarConEco({ tipo: "triangle", desde: 900, hasta: 2400, duracion: 0.2, espera: 0.15, volumen: 0.1 });
}

// La computadora gana un punto: una máquina que se apaga, con un zumbido que cae
function sonidoPuntoComputadora() {
  tocarSonido({ tipo: "sawtooth", desde: 500, hasta: 60, duracion: 0.5, espera: 0, volumen: 0.09 });
  tocarSonido({ tipo: "sine", desde: 250, hasta: 40, duracion: 0.5, espera: 0, volumen: 0.12 });
}

// Al agarrar una burbuja verde (poder): dos destellos que suben, como algo mágico "¡tiriring!"
function sonidoPoder() {
  tocarConEco({ tipo: "sine", desde: 700, hasta: 1800, duracion: 0.15, espera: 0, volumen: 0.15 });
  tocarConEco({ tipo: "sine", desde: 1100, hasta: 2800, duracion: 0.15, espera: 0.1, volumen: 0.12 });
}

// Cuando se rompe una muralla: un "crash" grave con un chispazo agudo encima
function sonidoMurallaRota() {
  tocarSonido({ tipo: "square", desde: 300, hasta: 50, duracion: 0.3, espera: 0, volumen: 0.08 });
  tocarConEco({ tipo: "triangle", desde: 2500, hasta: 600, duracion: 0.12, espera: 0, volumen: 0.12 });
}

// Al agarrar una burbuja roja (desventaja): un zumbido que baja, como algo que se descompone
function sonidoDesventaja() {
  tocarSonido({ tipo: "square", desde: 400, hasta: 90, duracion: 0.35, espera: 0, volumen: 0.07 });
}

// ---------- Sonidos exclusivos de las skins Épicas y Legendarias ----------

// Toca un pedazo de ruido ("shhh") pasado por un filtro: con esto se hacen el fuego, el agua,
// los truenos y las explosiones. La ficha dice:
// - filtro: "lowpass" (solo graves), "highpass" (solo agudos) o "bandpass" (una franja del medio)
// - desde / hasta: dónde está el filtro al principio y al final (si cambia, el ruido "se mueve")
// - duracion, espera y volumen: como en tocarSonido
function tocarRuido(ficha) {
  if (audio === null || sinEfectos || bufferRuido === null) {
    return;
  }
  const inicio = audio.currentTime + ficha.espera;
  const fin = inicio + ficha.duracion;

  const ruido = audio.createBufferSource();
  ruido.buffer = bufferRuido;
  ruido.loop = true;

  const filtro = audio.createBiquadFilter();
  filtro.type = ficha.filtro;
  filtro.frequency.setValueAtTime(ficha.desde, inicio);
  filtro.frequency.exponentialRampToValueAtTime(ficha.hasta, fin);

  const perillaVolumen = audio.createGain();
  perillaVolumen.gain.setValueAtTime(0.001, inicio);
  perillaVolumen.gain.exponentialRampToValueAtTime(ficha.volumen, inicio + 0.01);
  perillaVolumen.gain.exponentialRampToValueAtTime(0.001, fin);

  ruido.connect(filtro);
  filtro.connect(perillaVolumen);
  perillaVolumen.connect(audio.destination);
  ruido.start(inicio);
  ruido.stop(fin);
}

// Cada skin con sonido tiene su receta. Las de paleta suenan al golpear la pelota, las de
// pelota al rebotar, y las de tablero cuando alguien marca un punto.
const SONIDOS_EXCLUSIVOS = {
  // Paleta Electricidad: "¡bzzt!", un zumbido áspero con chispazos
  electricidad: function () {
    tocarSonido({ tipo: "sawtooth", desde: 140, hasta: 90, duracion: 0.18, espera: 0, volumen: 0.08 });
    tocarSonido({ tipo: "square", desde: 2200, hasta: 1400, duracion: 0.05, espera: 0, volumen: 0.04 });
    tocarRuido({ filtro: "highpass", desde: 4000, hasta: 6000, duracion: 0.06, espera: 0, volumen: 0.12 });
    tocarRuido({ filtro: "highpass", desde: 5000, hasta: 7000, duracion: 0.04, espera: 0.08, volumen: 0.1 });
  },
  // Paleta Galaxia: una campanita espacial, aguda y con eco
  galaxia: function () {
    tocarConEco({ tipo: "sine", desde: 1760, hasta: 1700, duracion: 0.45, espera: 0, volumen: 0.12 });
    tocarConEco({ tipo: "sine", desde: 2640, hasta: 2600, duracion: 0.3, espera: 0.02, volumen: 0.05 });
  },
  // Paleta Lava: chisporroteo, como agua en una sartén, y un "blop" grave
  lava: function () {
    tocarRuido({ filtro: "highpass", desde: 3000, hasta: 6000, duracion: 0.35, espera: 0, volumen: 0.1 });
    tocarRuido({ filtro: "bandpass", desde: 2500, hasta: 2500, duracion: 0.03, espera: 0.08, volumen: 0.15 });
    tocarRuido({ filtro: "bandpass", desde: 3500, hasta: 3500, duracion: 0.03, espera: 0.17, volumen: 0.12 });
    tocarSonido({ tipo: "sine", desde: 200, hasta: 80, duracion: 0.15, espera: 0, volumen: 0.15 });
  },
  // Pelota Fuego: "fwoosh", un soplido de fuego que sube
  fuego: function () {
    tocarRuido({ filtro: "bandpass", desde: 300, hasta: 2500, duracion: 0.25, espera: 0, volumen: 0.45 });
    tocarSonido({ tipo: "sine", desde: 120, hasta: 60, duracion: 0.2, espera: 0, volumen: 0.1 });
  },
  // Pelota Agua: "splash" y dos gotitas
  agua: function () {
    tocarRuido({ filtro: "bandpass", desde: 1500, hasta: 400, duracion: 0.2, espera: 0, volumen: 0.2 });
    tocarSonido({ tipo: "sine", desde: 600, hasta: 1300, duracion: 0.06, espera: 0.03, volumen: 0.12 });
    tocarSonido({ tipo: "sine", desde: 900, hasta: 1800, duracion: 0.05, espera: 0.1, volumen: 0.08 });
  },
  // Tablero Ciudad neón: un trueno (un "crack" y un retumbo largo y grave)
  ciudad: function () {
    tocarRuido({ filtro: "highpass", desde: 2000, hasta: 800, duracion: 0.12, espera: 0, volumen: 0.15 });
    tocarRuido({ filtro: "lowpass", desde: 500, hasta: 80, duracion: 1.6, espera: 0.05, volumen: 0.35 });
  },
  // Tablero Volcán: una explosión (un golpe grave y un ruido que se apaga)
  volcan: function () {
    tocarSonido({ tipo: "sine", desde: 130, hasta: 35, duracion: 0.7, espera: 0, volumen: 0.2 });
    tocarRuido({ filtro: "lowpass", desde: 1500, hasta: 100, duracion: 1, espera: 0, volumen: 0.22 });
  },
  // Tablero Aurora boreal: campanitas mágicas que suben, una detrás de otra
  aurora: function () {
    const notas = [1319, 1568, 1976, 2637]; // Mi, Sol, Si y Mi (más agudo)
    notas.forEach(function (nota, i) {
      tocarConEco({ tipo: "sine", desde: nota, hasta: nota, duracion: 0.35, espera: i * 0.08, volumen: 0.08 });
    });
  }
};

// La hora (en segundos) del último punto: los tableros Ciudad, Volcán y Aurora reaccionan
// con un relámpago, una erupción o luces más fuertes
let ultimoPuntoTablero = -100;

// ¿Qué skin tiene esta paleta? La computadora no tiene skin
function skinDePaleta(paleta) {
  if (paleta === jugador) {
    return skinPuesta.paleta;
  }
  if (modo === "dos") {
    return skinPuesta.paleta2;
  }
  return null;
}

// Al golpear la pelota con una paleta: si la paleta tiene sonido propio, suena ese;
// si no, y la pelota tiene sonido propio, suena el de la pelota; si no, el láser de siempre
function sonidoRebotePaleta(paleta) {
  const skinPaleta = skinDePaleta(paleta);
  if (SONIDOS_EXCLUSIVOS[skinPaleta]) {
    SONIDOS_EXCLUSIVOS[skinPaleta]();
  } else if (SONIDOS_EXCLUSIVOS[skinPuesta.pelota]) {
    SONIDOS_EXCLUSIVOS[skinPuesta.pelota]();
  } else {
    sonidoPaleta();
  }
}

// Al rebotar en el techo o el suelo: el sonido de la pelota, o el "blup" de siempre
function sonidoRebotePared() {
  if (SONIDOS_EXCLUSIVOS[skinPuesta.pelota]) {
    SONIDOS_EXCLUSIVOS[skinPuesta.pelota]();
  } else {
    sonidoPared();
  }
}

// Cuando alguien marca un punto: el tablero suena (además del sonido del punto) y reacciona
function sonidoTablero() {
  ultimoPuntoTablero = performance.now() / 1000;
  if (SONIDOS_EXCLUSIVOS[skinPuesta.tablero]) {
    SONIDOS_EXCLUSIVOS[skinPuesta.tablero]();
  }
}

// ---------- Música de fondo ----------
// También hecha con código: una canción misteriosa de película espacial (original, inventada
// para este juego), con sonidos de sintetizador: colchón de acordes, bajo pulsante, arpegio
// digital, tambores con eco y un "whoosh" que sube antes de repetir la canción.
//
// La canción se divide en "pasos" cortitos, como las casillas de una partitura:
// cada compás tiene 16 pasos y la canción tiene 4 compases (64 pasos), que se repiten sin parar.

const PULSOS_POR_MINUTO = 100;                       // la velocidad de la canción
const DURACION_PASO = 60 / PULSOS_POR_MINUTO / 4;    // cuántos segundos dura cada paso
const VOLUMEN_MUSICA = 0.5;                          // la música va más bajita que los efectos

// Los 4 acordes de la canción, uno por compás: La menor, Fa, Re menor y Fa menor.
// El salto de Fa menor de vuelta a La menor es típico de las películas del espacio:
// suena misterioso y "de otro mundo".
// Las notas van como números (los mismos que usan los teclados electrónicos):
// 60 es el Do del medio del piano; sumar 1 sube medio tono y sumar 12 sube una octava.
const ACORDES = [
  { bajo: 45, notas: [57, 60, 64, 69] }, // La menor: La, Do, Mi, La
  { bajo: 41, notas: [57, 60, 65, 69] }, // Fa: La, Do, Fa, La
  { bajo: 38, notas: [57, 62, 65, 69] }, // Re menor: La, Re, Fa, La
  { bajo: 41, notas: [56, 60, 65, 68] }  // Fa menor: La bemol, Do, Fa, La bemol
];

// El orden en que el arpegio toca las 4 notas del acorde: sube y baja, como una ola
const ORDEN_ARPEGIO = [0, 1, 2, 3, 2, 1, 2, 3];

let eco = null;            // el "eco": repite lo que le llega, cada vez más bajito
let salidaMusica = null;   // la "perilla de volumen" general de la música
let bufferRuido = null;    // un pedacito de ruido, para hacer el platillo
let musicaSonando = false; // ¿la música está andando?
let pasoActual = 0;        // en qué paso de la canción vamos (de 0 a 63)
let tiempoProximoPaso = 0; // a qué hora (del equipo de sonido) toca el próximo paso

// Convierte un número de nota en su frecuencia (69 es la nota La, que vibra 440 veces por segundo)
function frecuenciaDeNota(nota) {
  return 440 * Math.pow(2, (nota - 69) / 12);
}

// Prepara lo que la música necesita (se llama una sola vez, al prender el sonido)
function prepararMusica() {
  // Perilla de volumen general de la música, conectada a los parlantes
  salidaMusica = audio.createGain();
  salidaMusica.gain.value = VOLUMEN_MUSICA;
  salidaMusica.connect(audio.destination);

  // El eco: un "retraso" que devuelve el sonido 3 pasos más tarde. Parte de lo que sale
  // vuelve a entrar al retraso (la "vuelta"), así que se repite varias veces, cada vez más bajito.
  eco = audio.createDelay();
  eco.delayTime.value = DURACION_PASO * 3;
  const vuelta = audio.createGain();
  vuelta.gain.value = 0.4;   // cada repetición suena al 40% de la anterior
  eco.connect(vuelta);
  vuelta.connect(eco);       // la vuelta: el sonido regresa al retraso
  eco.connect(salidaMusica); // y lo que sale del retraso se escucha

  // Ruido: números al azar, que suenan como "shhh". Con él hacemos los tambores y el "whoosh".
  const muestras = audio.sampleRate; // 1 segundo de ruido (se repite si hace falta más)
  bufferRuido = audio.createBuffer(1, muestras, audio.sampleRate);
  const datos = bufferRuido.getChannelData(0);
  for (let i = 0; i < muestras; i++) {
    datos[i] = Math.random() * 2 - 1; // un número al azar entre -1 y 1
  }
}

// Toca una nota de la música. Se parece a tocarSonido, pero:
// - va a la perilla de la música (y no directo a los parlantes)
// - recibe la hora exacta en que debe sonar ("inicio")
// - puede pasar por un "filtro" que le quita los agudos, para que suene más suave
// - "ataque" (opcional): cuántos segundos tarda en llegar a su volumen. Corto = golpe;
//   largo = la nota aparece despacio, como niebla
// - "conEco" (opcional): si es true, la nota también pasa por el eco
// - "filtroHasta" (opcional): el filtro se va abriendo hasta esta frecuencia, así la nota
//   empieza oscura y se va iluminando
// - "desafinar" (opcional): corre la nota un poquito (en centésimas de medio tono).
//   Dos notas iguales, una un poco desafinada, suenan "anchas", como sintetizador de película
function notaMusica(ficha) {
  const fin = ficha.inicio + ficha.duracion;
  let ataque = 0.01;
  if (ficha.ataque) {
    ataque = ficha.ataque;
  }

  const oscilador = audio.createOscillator();
  oscilador.type = ficha.tipo;
  oscilador.frequency.setValueAtTime(ficha.desde, ficha.inicio);
  oscilador.frequency.exponentialRampToValueAtTime(ficha.hasta, fin);
  if (ficha.desafinar) {
    oscilador.detune.value = ficha.desafinar;
  }

  const perillaVolumen = audio.createGain();
  perillaVolumen.gain.setValueAtTime(0.001, ficha.inicio);
  perillaVolumen.gain.exponentialRampToValueAtTime(ficha.volumen, ficha.inicio + ataque);
  perillaVolumen.gain.exponentialRampToValueAtTime(0.001, fin);

  if (ficha.filtro) {
    // oscilador → filtro → perilla de volumen
    const filtro = audio.createBiquadFilter();
    filtro.type = "lowpass";               // deja pasar los graves y quita los agudos
    filtro.frequency.setValueAtTime(ficha.filtro, ficha.inicio);
    if (ficha.filtroHasta) {
      filtro.frequency.exponentialRampToValueAtTime(ficha.filtroHasta, fin);
    }
    oscilador.connect(filtro);
    filtro.connect(perillaVolumen);
  } else {
    oscilador.connect(perillaVolumen);
  }
  perillaVolumen.connect(salidaMusica);
  if (ficha.conEco) {
    perillaVolumen.connect(eco); // además de sonar, entra al eco
  }

  oscilador.start(ficha.inicio);
  oscilador.stop(fin);
}

// Toca un pedazo de ruido pasado por un filtro. Con esto hacemos el platillo ("tss"),
// el golpe ("chk") y el "whoosh" que sube. La ficha dice:
// - filtro: "highpass" (solo agudos) o "bandpass" (solo una franja del medio)
// - desde / hasta: dónde está el filtro al principio y al final (si cambia, el ruido "se mueve")
// - subiendo: si es true, el ruido crece en vez de apagarse (para el "whoosh")
function ruidoMusica(ficha) {
  const fin = ficha.inicio + ficha.duracion;

  const ruido = audio.createBufferSource();
  ruido.buffer = bufferRuido;
  ruido.loop = true; // si dura más de 1 segundo, el ruido vuelve a empezar

  const filtro = audio.createBiquadFilter();
  filtro.type = ficha.filtro;
  filtro.frequency.setValueAtTime(ficha.desde, ficha.inicio);
  filtro.frequency.exponentialRampToValueAtTime(ficha.hasta, fin);

  const perillaVolumen = audio.createGain();
  if (ficha.subiendo) {
    perillaVolumen.gain.setValueAtTime(0.001, ficha.inicio);
    perillaVolumen.gain.exponentialRampToValueAtTime(ficha.volumen, fin - 0.02);
    perillaVolumen.gain.linearRampToValueAtTime(0, fin); // y se corta de golpe
  } else {
    perillaVolumen.gain.setValueAtTime(ficha.volumen, ficha.inicio);
    perillaVolumen.gain.exponentialRampToValueAtTime(0.001, fin);
  }

  ruido.connect(filtro);
  filtro.connect(perillaVolumen);
  perillaVolumen.connect(salidaMusica);
  if (ficha.conEco) {
    perillaVolumen.connect(eco);
  }
  ruido.start(ficha.inicio);
  ruido.stop(fin);
}

// La rapidez con que sale la pelota al empezar cada punto (300 hacia el lado y 180 hacia
// arriba o abajo). Math.sqrt es la raíz cuadrada: así se calcula la rapidez total (unos 350).
const RAPIDEZ_INICIAL = Math.sqrt(300 * 300 + 180 * 180);

// La "intensidad" de la música: un número de 0 a 1 que depende de la rapidez de la pelota.
// 0 = la pelota recién sale (música tranquila); 1 = la pelota va a toda velocidad (música a full).
function calcularIntensidad() {
  if (!jugando) {
    return 0;
  }
  const rapidez = Math.sqrt(pelota.velocidadX * pelota.velocidadX + pelota.velocidadY * pelota.velocidadY);
  let intensidad = (rapidez - RAPIDEZ_INICIAL) / (RAPIDEZ_MAXIMA - RAPIDEZ_INICIAL);
  if (intensidad < 0) {
    intensidad = 0;
  }
  if (intensidad > 1) {
    intensidad = 1;
  }
  return intensidad;
}

// Toca lo que corresponde a un paso de la canción, a la hora "inicio"
function tocarPaso(paso, inicio) {
  const acorde = ACORDES[Math.floor(paso / 16)]; // cada 16 pasos cambia el acorde
  const pasoDelCompas = paso % 16;               // en qué paso del compás vamos (0 a 15)
  const intensidad = calcularIntensidad();       // qué tan rápido va la pelota (de 0 a 1)

  // Colchón de sintetizador: al empezar cada compás, las 3 primeras notas del acorde.
  // Cada nota se toca 2 veces, una un poquito más baja y otra un poquito más alta: así suena
  // "ancha", como en las películas espaciales. Su filtro se va abriendo durante el compás:
  // empieza oscuro y se va iluminando, como una nave que se acerca.
  if (pasoDelCompas === 0) {
    const desafinados = [-10, 10];
    for (let i = 0; i < 3; i++) {
      const f = frecuenciaDeNota(acorde.notas[i]);
      for (let d = 0; d < desafinados.length; d++) {
        notaMusica({ tipo: "sawtooth", desde: f, hasta: f, inicio: inicio, duracion: DURACION_PASO * 16,
                     volumen: 0.02, ataque: 0.6, filtro: 300, filtroHasta: 2000, desafinar: desafinados[d] });
      }
    }
  }

  // Bombo de película: profundo, 2 veces por compás (pasos 0 y 8): "buuum".
  // Con intensidad alta (desde 0,6) suena 4 veces por compás: "buum, buum, buum, buum"
  let tocaBombo = pasoDelCompas === 0 || pasoDelCompas === 8;
  if (intensidad >= 0.6 && pasoDelCompas % 4 === 0) {
    tocaBombo = true;
  }
  if (tocaBombo) {
    notaMusica({ tipo: "sine", desde: 110, hasta: 35, inicio: inicio, duracion: 0.4, volumen: 0.5 });
  }

  // Golpe con eco: un "chk" de ruido en los pasos 4 y 12, que rebota como en una nave vacía
  if (pasoDelCompas === 4 || pasoDelCompas === 12) {
    ruidoMusica({ filtro: "bandpass", desde: 1800, hasta: 900, inicio: inicio, duracion: 0.18,
                  volumen: 0.12, conEco: true });
  }

  // Platillo: un "tss" suavecito entre los pulsos (pasos 2, 6, 10 y 14).
  // Con intensidad media (desde 0,3) se suman "tss" más bajitos en los pasos impares:
  // el ritmo se siente el doble de apurado
  if (pasoDelCompas % 4 === 2) {
    ruidoMusica({ filtro: "highpass", desde: 8000, hasta: 8000, inicio: inicio, duracion: 0.05, volumen: 0.03 });
  } else if (intensidad >= 0.3 && pasoDelCompas % 2 === 1) {
    ruidoMusica({ filtro: "highpass", desde: 9000, hasta: 9000, inicio: inicio, duracion: 0.03, volumen: 0.02 });
  }

  // Bajo pulsante: notas cortas cada 2 pasos, siempre iguales, que empujan como un motor.
  // Al final del compás (paso 14) salta una octava arriba para avisar que viene otro acorde.
  if (pasoDelCompas % 2 === 0) {
    let nota = acorde.bajo;
    if (pasoDelCompas === 14) {
      nota = nota + 12;
    }
    const f = frecuenciaDeNota(nota);
    // Mientras más intensidad, más se abre su filtro: el bajo suena más "rugiente"
    notaMusica({ tipo: "sawtooth", desde: f, hasta: f, inicio: inicio, duracion: DURACION_PASO * 1.5,
                 volumen: 0.11, filtro: 600 + 900 * intensidad });
  }

  // Arpegio digital: en cada paso, una nota corta con onda "cuadrada" (el sonido de los
  // computadores), que sube y baja como una ola, una octava más aguda y con eco.
  // Mientras más intensidad, más brillante y un poco más fuerte.
  const cual = ORDEN_ARPEGIO[pasoDelCompas % 8]; // qué nota del acorde toca ahora
  const f = frecuenciaDeNota(acorde.notas[cual] + 12);
  notaMusica({ tipo: "square", desde: f, hasta: f, inicio: inicio, duracion: DURACION_PASO * 0.6,
               volumen: 0.025 + 0.015 * intensidad, filtro: 2500 + 3500 * intensidad, conEco: true });

  // Con intensidad máxima (desde 0,9), el arpegio se duplica una octava más arriba: suena
  // como una alarma de nave espacial
  if (intensidad >= 0.9) {
    notaMusica({ tipo: "square", desde: f * 2, hasta: f * 2, inicio: inicio, duracion: DURACION_PASO * 0.5,
                 volumen: 0.015, filtro: 6000 });
  }

  // "Whoosh": en el último compás, un ruido que sube y crece, como una nave acelerando,
  // y se corta justo cuando la canción vuelve a empezar
  if (paso === 48) {
    ruidoMusica({ filtro: "bandpass", desde: 300, hasta: 6000, inicio: inicio, duracion: DURACION_PASO * 16,
                  volumen: 0.07, subiendo: true });
  }
}

// El "director de orquesta": cada 25 milésimas de segundo revisa si hay notas que
// programar para la próxima décima de segundo, y las deja listas a la hora exacta.
// (Así la música no se atrasa aunque el juego esté ocupado dibujando.)
function programarMusica() {
  if (!musicaSonando || audio === null || sinMusica) {
    return;
  }
  // Si nos atrasamos mucho (por ejemplo, el navegador estuvo en pausa), saltamos al presente
  if (tiempoProximoPaso < audio.currentTime) {
    tiempoProximoPaso = audio.currentTime + 0.05;
  }
  while (tiempoProximoPaso < audio.currentTime + 0.1) {
    tocarPaso(pasoActual, tiempoProximoPaso);
    tiempoProximoPaso = tiempoProximoPaso + DURACION_PASO;
    pasoActual = (pasoActual + 1) % 64; // después del paso 63 vuelve al 0
  }
}
setInterval(programarMusica, 25);

// Hace sonar la música (desde donde quedó)
function empezarMusica() {
  if (audio === null || musicaSonando) {
    return;
  }
  musicaSonando = true;
  tiempoProximoPaso = audio.currentTime + 0.05;
}

// Detiene la música
function detenerMusica() {
  musicaSonando = false;
}

// ---------- Movimiento ----------

// Evita que una paleta se salga de la cancha por arriba o por abajo
function limitarPaleta(paleta) {
  if (paleta.y < 0) {
    paleta.y = 0;
  }
  if (paleta.y > ALTO - paleta.alto) {
    paleta.y = ALTO - paleta.alto;
  }
}

// Elige al azar un nuevo error de puntería para la computadora
function nuevoErrorComputadora() {
  // Math.random() da un número entre 0 y 1; así lo convertimos en uno
  // entre -error y +error (por ejemplo, entre -55 y 55 en normal)
  errorPunteria = (Math.random() * 2 - 1) * dificultad.error;
}

// Mueve la paleta de la computadora
function moverComputadora(segundos) {
  // ¿Hacia qué altura quiere llevar el centro de su paleta?
  let objetivo = ALTO / 2; // si la pelota se aleja, vuelve al centro a esperar

  // Si hay dos pelotas, vigila la que viene hacia ella y está más cerca
  let vigilada = pelota;
  if (pelotaExtra !== null && pelotaExtra.velocidadX > 0) {
    if (pelota.velocidadX <= 0 || pelotaExtra.x > pelota.x) {
      vigilada = pelotaExtra;
    }
  }

  // Si la pelota viene hacia ella y ya pasó la línea de reacción, la sigue (con su error)
  if (vigilada.velocidadX > 0 && vigilada.x > dificultad.lineaReaccion) {
    objetivo = vigilada.y + errorPunteria * multiplicadorError(computadora);
  }

  // Avanza hacia el objetivo, pero nunca más rápido que su velocidad máxima
  const centro = computadora.y + computadora.alto / 2;
  const distancia = objetivo - centro;          // positiva = tiene que bajar, negativa = subir
  const pasoMaximo = dificultad.velocidad * multiplicadorVelocidad(computadora) * segundos;

  if (distancia > pasoMaximo) {
    computadora.y = computadora.y + pasoMaximo;  // baja todo lo que puede
  } else if (distancia < -pasoMaximo) {
    computadora.y = computadora.y - pasoMaximo;  // sube todo lo que puede
  } else {
    computadora.y = computadora.y + distancia;   // está cerca: llega justo al objetivo
  }

  limitarPaleta(computadora);
}

// Mueve una paleta hacia arriba o hacia abajo.
// "subir" y "bajar" son true si la tecla correspondiente está apretada.
function moverPaletaConTeclas(paleta, subir, bajar, segundos) {
  if (subir) {
    paleta.y = paleta.y - VELOCIDAD_PALETA * multiplicadorVelocidad(paleta) * segundos;
  }
  if (bajar) {
    paleta.y = paleta.y + VELOCIDAD_PALETA * multiplicadorVelocidad(paleta) * segundos;
  }
  limitarPaleta(paleta);
}

// Mueve la paleta celeste (izquierda)
function moverJugador(segundos) {
  if (modo === "dos") {
    // En 2 jugadores, las flechas son de Rojo: Celeste usa solo W y S
    moverPaletaConTeclas(jugador, teclas.w, teclas.s, segundos);
  } else {
    // Contra la computadora sirven las flechas y también W y S
    moverPaletaConTeclas(jugador, teclas.arriba || teclas.w, teclas.abajo || teclas.s, segundos);
  }
}

// Mueve la paleta roja (derecha) con las flechas, en modo 2 jugadores
function moverJugadorRojo(segundos) {
  moverPaletaConTeclas(computadora, teclas.arriba, teclas.abajo, segundos);
}

// Anota la posición actual de la pelota en la estela
function guardarEstela() {
  estela.push({ x: pelota.x, y: pelota.y }); // agrega la posición al final de la lista
  if (estela.length > LARGO_ESTELA) {
    estela.shift();                          // y si la lista es muy larga, borra la más vieja
  }
}

// Devuelve la pelota al centro y la lanza.
// "direccion" es -1 para lanzarla hacia mí (izquierda) y 1 hacia la computadora (derecha).
function reiniciarPelota(direccion) {
  pelota.x = ANCHO / 2;
  pelota.y = ALTO / 2;
  estela = []; // borramos la estela, para que no quede una cola desde el borde hasta el centro
  pelota.velocidadX = direccion * 300;
  nuevoErrorComputadora();

  // Elige al azar si sale hacia arriba o hacia abajo
  if (Math.random() < 0.5) {
    pelota.velocidadY = -180;
  } else {
    pelota.velocidadY = 180;
  }
}

// Revisa si la pelota está tocando una paleta
function tocaPaleta(paleta, bola) {
  return (
    bola.x - bola.radio < paleta.x + ANCHO_PALETA && // el lado izquierdo de la pelota pasó el lado derecho de la paleta
    bola.x + bola.radio > paleta.x &&                // el lado derecho de la pelota pasó el lado izquierdo de la paleta
    bola.y + bola.radio > paleta.y &&                // la pelota no está más arriba que la paleta
    bola.y - bola.radio < paleta.y + paleta.alto     // la pelota no está más abajo que la paleta
  );
}

// Hace rebotar la pelota en una paleta.
// "direccion" es 1 para mandarla a la derecha y -1 para mandarla a la izquierda.
function rebotarEnPaleta(paleta, direccion, bola) {
  // ¿Dónde pegó la pelota? -1 = punta de arriba, 0 = centro, 1 = punta de abajo
  const centroPaleta = paleta.y + paleta.alto / 2;
  let impacto = (bola.y - centroPaleta) / (paleta.alto / 2);
  if (impacto < -1) {
    impacto = -1;
  }
  if (impacto > 1) {
    impacto = 1;
  }

  // El ángulo de salida: 0 en el centro, hasta 60 grados en las puntas
  const angulo = impacto * (Math.PI / 3); // Math.PI / 3 son 60 grados

  // La rapidez de la pelota sube un poquito con cada golpe, hasta un máximo
  let rapidez = Math.hypot(bola.velocidadX, bola.velocidadY) * ACELERACION;
  if (rapidez > RAPIDEZ_MAXIMA) {
    rapidez = RAPIDEZ_MAXIMA;
  }
  bola.velocidadX = direccion * rapidez * Math.cos(angulo);
  bola.velocidadY = rapidez * Math.sin(angulo);
}

// Mueve la pelota un poquito. "segundos" es el tiempo desde la vuelta anterior.
function moverPelota(bola, segundos) {
  bola.x = bola.x + bola.velocidadX * segundos;
  bola.y = bola.y + bola.velocidadY * segundos;

  // Rebote en el borde de arriba
  if (bola.y - bola.radio < 0) {
    bola.y = bola.radio;                       // la dejamos justo en el borde
    bola.velocidadY = Math.abs(bola.velocidadY); // ahora va hacia abajo
    crearCharco(bola.x, 0, 0, 1);             // si es la pelota de agua, deja un charco
    sonidoRebotePared();
  }

  // Rebote en el borde de abajo
  if (bola.y + bola.radio > ALTO) {
    bola.y = ALTO - bola.radio;
    bola.velocidadY = -Math.abs(bola.velocidadY); // ahora va hacia arriba
    crearCharco(bola.x, ALTO, 0, -1);
    sonidoRebotePared();
  }

  // Rebote en mi paleta (solo si la pelota viene hacia la izquierda)
  if (bola.velocidadX < 0 && tocaPaleta(jugador, bola)) {
    bola.x = jugador.x + ANCHO_PALETA + bola.radio; // la dejamos justo delante de la paleta
    rebotarEnPaleta(jugador, 1, bola);                      // y la mandamos a la derecha
    crearCharco(jugador.x + ANCHO_PALETA, bola.y, 1, 0);
    sonidoRebotePaleta(jugador);
    nuevoErrorComputadora(); // la computadora apunta distinto en cada jugada
  }

  // Rebote en la paleta de la computadora (solo si la pelota viene hacia la derecha)
  if (bola.velocidadX > 0 && tocaPaleta(computadora, bola)) {
    bola.x = computadora.x - bola.radio;
    rebotarEnPaleta(computadora, -1, bola);                  // la mandamos a la izquierda
    crearCharco(computadora.x, bola.y, -1, 0);
    sonidoRebotePaleta(computadora);
  }

  // Rebote en mi muralla (si tengo una): la pelota vuelve y la muralla se rompe
  if (jugador.muralla && bola.velocidadX < 0 && bola.x - bola.radio < X_MURALLA_IZQUIERDA) {
    bola.x = X_MURALLA_IZQUIERDA + bola.radio;
    bola.velocidadX = Math.abs(bola.velocidadX); // rebota como en una pared
    romperMuralla(jugador, X_MURALLA_IZQUIERDA, bola.y);
    nuevoErrorComputadora();
  }

  // Rebote en la muralla de la derecha (la computadora o Rojo)
  if (computadora.muralla && bola.velocidadX > 0 && bola.x + bola.radio > X_MURALLA_DERECHA) {
    bola.x = X_MURALLA_DERECHA - bola.radio;
    bola.velocidadX = -Math.abs(bola.velocidadX);
    romperMuralla(computadora, X_MURALLA_DERECHA, bola.y);
  }

  // Si sale por la izquierda: punto para la derecha (la computadora o Rojo),
  // y la pelota sale hacia la izquierda, porque Celeste perdió el punto
  if (bola.x + bola.radio < 0) {
    computadora.puntos = computadora.puntos + 1;
    if (modo === "dos") {
      sonidoPuntoMio();          // en 2 jugadores siempre gana alguien: suena la "carga"
    } else {
      sonidoPuntoComputadora();  // contra la computadora, perder suena a "apagón"
    }
    sonidoTablero(); // el tablero también suena y reacciona (si tiene sonido propio)
    despuesDelPunto(bola, -1);
  }

  // Si sale por la derecha: punto para mí,
  // y la pelota sale hacia la computadora
  if (bola.x - bola.radio > ANCHO) {
    jugador.puntos = jugador.puntos + 1;
    if (modo === "computadora") {
      ganarMonedas(MONEDAS_POR_PUNTO); // cada punto contra la computadora vale monedas
    }
    sonidoPuntoMio();
    sonidoTablero();
    despuesDelPunto(bola, 1);
  }
}

// Qué pasa con las pelotas después de un punto. Si había dos pelotas en la cancha,
// la que salió desaparece y el juego sigue con la otra. Si era la única, vuelve al centro.
// "direccion" es hacia dónde sale la pelota nueva (-1 = izquierda, 1 = derecha).
function despuesDelPunto(bola, direccion) {
  if (bola === pelotaExtra) {
    pelotaExtra = null;      // salió la pelota extra: desaparece, y sigue la principal
  } else if (pelotaExtra !== null) {
    pelota = pelotaExtra;    // salió la principal: la extra pasa a ser la principal
    pelotaExtra = null;
    estela = [];
  } else {
    reiniciarPelota(direccion); // era la única pelota: vuelve al centro
  }
  revisarFinDelPartido();
}

// ---------- Burbujas ----------
// Cada 10 segundos de juego, una burbuja cruza la cancha de un lado al otro, a una altura
// al azar. La primera sale por un lado al azar, y después se van turnando: derecha,
// izquierda, derecha... Cuando llega al otro borde, se va por fuera de la cancha.
//
// Cada burbuja trae algo al azar: un poder (burbuja verde) o una desventaja (burbuja roja).
// Se agarra tocándola con la paleta, y la computadora también puede agarrarlas.
// La pelota las atraviesa: solo cuentan las paletas.

const SEGUNDOS_ENTRE_BURBUJAS = 10;
const VELOCIDAD_BURBUJA = 130; // velocidad media baja: tarda unos 6 segundos en cruzar
const RADIO_BURBUJA = 22; // un poco grande, para que se vea bien el ícono de adentro
const COLOR_PODER = "#39ff6a";      // verde neón
const COLOR_DESVENTAJA = "#ff3b3b"; // rojo neón

// Todo lo que puede traer una burbuja. Cada uno tiene la misma probabilidad de salir.
// (La muralla y la pelota x2 van aparte de los efectos con tiempo: ver más abajo.)
const EFECTOS = [
  { nombre: "pelotaDoble", esPoder: true },   // tirar una segunda pelota
  { nombre: "ancha",       esPoder: true },   // paleta más ancha
  { nombre: "rapida",      esPoder: true },   // paleta más rápida
  { nombre: "muralla",     esPoder: true },   // muralla detrás de la paleta
  { nombre: "chica",       esPoder: false },  // paleta más chica
  { nombre: "lenta",       esPoder: false }   // paleta más lenta
];

let burbujas = [];          // las burbujas que están cruzando ahora (una lista)
let reventones = [];        // los anillos que se agrandan cuando se revienta una burbuja
let relojBurbujas = 0;      // cuántos segundos van desde la última burbuja
let ladoProximaBurbuja = 1; // 1 = sale por la izquierda (va a la derecha); -1 = sale por la derecha

// Deja todo listo para un partido nuevo: sin burbujas y con el primer lado al azar
function reiniciarBurbujas() {
  burbujas = [];
  pelotaExtra = null;
  reventones = [];
  dejarPaletaNormal(jugador);      // las dos paletas empiezan normales
  dejarPaletaNormal(computadora);
  relojBurbujas = 0;
  if (Math.random() < 0.5) { // como tirar una moneda
    ladoProximaBurbuja = 1;
  } else {
    ladoProximaBurbuja = -1;
  }
}

// Crea una burbuja nueva en el borde que toca, a una altura al azar
function crearBurbuja() {
  let x = -RADIO_BURBUJA;          // justo afuera del borde izquierdo
  if (ladoProximaBurbuja === -1) {
    x = ANCHO + RADIO_BURBUJA;     // justo afuera del borde derecho
  }
  // Altura al azar, dejando un margen para que no salga pegada al techo ni al suelo
  const margen = RADIO_BURBUJA + 20;
  const y = margen + Math.random() * (ALTO - margen * 2);

  // Elegimos qué trae, al azar: un número entero entre 0 y 5, que es su lugar en la lista EFECTOS
  const efecto = EFECTOS[Math.floor(Math.random() * EFECTOS.length)];

  // push agrega la burbuja al final de la lista
  burbujas.push({ x: x, y: y, velocidadX: ladoProximaBurbuja * VELOCIDAD_BURBUJA, efecto: efecto });

  ladoProximaBurbuja = -ladoProximaBurbuja; // la próxima sale por el otro lado
}

// Cuenta el tiempo, crea burbujas cuando toca, las mueve y saca las que ya cruzaron
function moverBurbujas(segundos) {
  actualizarEfectos(segundos); // los efectos activos van perdiendo tiempo
  relojBurbujas = relojBurbujas + segundos;
  if (relojBurbujas >= SEGUNDOS_ENTRE_BURBUJAS && sinPoderes) {
    relojBurbujas = 0; // con los poderes apagados no sale ninguna burbuja
  }
  if (relojBurbujas >= SEGUNDOS_ENTRE_BURBUJAS) {
    relojBurbujas = relojBurbujas - SEGUNDOS_ENTRE_BURBUJAS;
    crearBurbuja();
  }

  for (let i = 0; i < burbujas.length; i++) {
    burbujas[i].x = burbujas[i].x + burbujas[i].velocidadX * segundos;
  }

  // ¿Alguna paleta tocó una burbuja? La de la derecha es la computadora o Rojo
  burbujas = burbujas.filter(function (burbuja) {
    if (tocaBurbuja(jugador, burbuja)) {
      agarrarBurbuja(jugador, burbuja);
      return false; // false = la sacamos de la lista
    }
    if (tocaBurbuja(computadora, burbuja)) {
      agarrarBurbuja(computadora, burbuja);
      return false;
    }
    return true;    // true = sigue en la lista
  });

  // filter deja en la lista solo las burbujas que siguen dentro (o entrando a) la cancha:
  // las que ya salieron por el otro lado desaparecen
  burbujas = burbujas.filter(function (burbuja) {
    const salioPorLaDerecha = burbuja.velocidadX > 0 && burbuja.x - RADIO_BURBUJA > ANCHO;
    const salioPorLaIzquierda = burbuja.velocidadX < 0 && burbuja.x + RADIO_BURBUJA < 0;
    return !salioPorLaDerecha && !salioPorLaIzquierda;
  });

  // Los anillos de los reventones se agrandan y se borran después de 0,4 segundos
  for (let i = 0; i < reventones.length; i++) {
    reventones[i].tiempo = reventones[i].tiempo + segundos;
  }
  reventones = reventones.filter(function (reventon) {
    return reventon.tiempo < 0.4;
  });
}

// ¿Una paleta (un rectángulo) toca una burbuja (un círculo)?
// Buscamos el punto de la paleta más cercano al centro de la burbuja: si ese punto está
// a menos distancia que el radio, se tocan.
function tocaBurbuja(paleta, burbuja) {
  // Math.max y Math.min "encierran" el centro de la burbuja dentro de la paleta
  const cercanoX = Math.max(paleta.x, Math.min(burbuja.x, paleta.x + ANCHO_PALETA));
  const cercanoY = Math.max(paleta.y, Math.min(burbuja.y, paleta.y + paleta.alto));
  const dx = burbuja.x - cercanoX;
  const dy = burbuja.y - cercanoY;
  // Pitágoras: distancia² = dx² + dy² (comparamos sin sacar la raíz, que da lo mismo)
  return dx * dx + dy * dy <= RADIO_BURBUJA * RADIO_BURBUJA;
}

// Una paleta agarró una burbuja: suena, se revienta y (en el próximo paso) hace su efecto
function agarrarBurbuja(paleta, burbuja) {
  if (burbuja.efecto.esPoder) {
    sonidoPoder();
  } else {
    sonidoDesventaja();
  }
  reventones.push({ x: burbuja.x, y: burbuja.y, color: colorDeBurbuja(burbuja), tiempo: 0 });
  console.log("Burbuja agarrada:", burbuja.efecto.nombre);
  aplicarEfecto(paleta, burbuja.efecto.nombre);
}

// ---------- Efectos de las burbujas ----------

const SEGUNDOS_EFECTO = 10;  // cuánto dura cada efecto
const ALTO_ANCHA = 120;      // paleta ancha: 1,5 veces el alto normal (80)
const ALTO_CHICA = 50;       // paleta chica: un poco más de la mitad

// Los efectos que duran 10 segundos (la muralla y la pelota x2 van aparte, más abajo)
const EFECTOS_LISTOS = ["ancha", "chica", "rapida", "lenta"];

// La muralla: una barrera detrás de la paleta, que cubre todo el alto de la cancha.
// No tiene límite de tiempo: dura hasta que la pelota rebota en ella una vez.
// Va aparte de los otros efectos: puedes tener, por ejemplo, la paleta ancha y la muralla.
const X_MURALLA_IZQUIERDA = 10;          // un poco detrás de mi paleta (que está en x = 24)
const X_MURALLA_DERECHA = ANCHO - 10;    // un poco detrás de la paleta de la derecha
// (Cada paleta tiene "muralla": true si tiene una, false si no)

// La pelota chocó con una muralla: se rompe, suena y deja un reventón
function romperMuralla(paleta, x, y) {
  paleta.muralla = false;
  sonidoMurallaRota();
  reventones.push({ x: x, y: y, color: COLOR_PODER, tiempo: 0 });
}

// Deja una paleta completamente normal: sin efecto, sin muralla y sin pelota guardada
function dejarPaletaNormal(paleta) {
  quitarEfecto(paleta);
  paleta.muralla = false;
  paleta.pelotaGuardada = false;
}

// ---------- Pelota x2 ----------
// Con una burbuja de "pelota x2" guardas una segunda pelota, y la tiras cuando quieras:
// Celeste con la barra espaciadora, Rojo con Enter, y en el celular con doble toque.
// Sale desde el centro de tu paleta hacia el rival. Solo puede haber una pelota extra a la vez.
// (Cada paleta tiene "pelotaGuardada": true si tiene una guardada, false si no)

// Tira la pelota guardada de una paleta, si tiene una y no hay otra pelota extra en la cancha
function lanzarPelotaExtra(paleta) {
  if (!jugando || enPausa || !paleta.pelotaGuardada || pelotaExtra !== null) {
    return;
  }
  paleta.pelotaGuardada = false;

  // Hacia dónde sale: si es mi paleta (izquierda), hacia la derecha; si no, hacia la izquierda
  let direccion = 1;
  let x = paleta.x + ANCHO_PALETA + pelota.radio + 1; // justo delante de mi paleta
  if (paleta === computadora) {
    direccion = -1;
    x = paleta.x - pelota.radio - 1;                   // justo delante de la paleta derecha
  }

  // Sale con la rapidez inicial, un poquito inclinada al azar (hasta 20 grados)
  const angulo = (Math.random() * 2 - 1) * (Math.PI / 9); // Math.PI / 9 son 20 grados
  pelotaExtra = {
    x: x,
    y: paleta.y + paleta.alto / 2,                    // desde el centro de la paleta
    radio: pelota.radio,
    velocidadX: direccion * RAPIDEZ_INICIAL * Math.cos(angulo),
    velocidadY: RAPIDEZ_INICIAL * Math.sin(angulo)
  };
  sonidoPaleta();
  nuevoErrorComputadora();
}

// Teclas para tirar la pelota guardada: espacio (Celeste) y Enter (Rojo, en 2 jugadores)
document.addEventListener("keydown", function (evento) {
  if (!jugando || enPausa) {
    return; // en el menú, el espacio y el Enter siguen sirviendo para apretar botones
  }
  if (evento.key === " ") {
    evento.preventDefault(); // que el espacio no apriete ningún botón ni mueva la página
    lanzarPelotaExtra(jugador);
  }
  if (evento.key === "Enter" && modo === "dos") {
    evento.preventDefault();
    lanzarPelotaExtra(computadora);
  }
});

// Doble toque en el celular (o doble clic): dos toques seguidos en menos de 0,3 segundos.
// Anotamos cuándo fue el último toque de cada paleta.
const ultimoToque = new Map(); // un Map es como un objeto, pero sus "llaves" pueden ser las paletas
function revisarDobleToque(paleta) {
  const ahora = performance.now();
  const anterior = ultimoToque.get(paleta);
  if (anterior !== undefined && ahora - anterior < 300) {
    lanzarPelotaExtra(paleta);
    ultimoToque.delete(paleta); // así un tercer toque no cuenta como otro doble toque
  } else {
    ultimoToque.set(paleta, ahora);
  }
}

// Dibuja las murallas que estén puestas: una línea verde brillante de arriba a abajo
function dibujarMurallas() {
  const paletas = [jugador, computadora];
  const posicionesX = [X_MURALLA_IZQUIERDA, X_MURALLA_DERECHA];
  for (let i = 0; i < paletas.length; i++) {
    if (!paletas[i].muralla) {
      continue;
    }
    const x = posicionesX[i];
    // Un resplandor suave alrededor...
    pincel.fillStyle = COLOR_PODER;
    pincel.globalAlpha = 0.15;
    pincel.fillRect(x - 6, 0, 12, ALTO);
    pincel.globalAlpha = 1;
    // ...y la línea brillante al medio
    pincel.strokeStyle = COLOR_PODER;
    pincel.lineWidth = 3;
    pincel.shadowColor = COLOR_PODER;
    pincel.shadowBlur = 15;
    pincel.beginPath();
    pincel.moveTo(x, 0);
    pincel.lineTo(x, ALTO);
    pincel.stroke();
    pincel.shadowBlur = 0;
  }
}

// Qué tan rápido se mueve una paleta según su efecto: 1 = normal
function multiplicadorVelocidad(paleta) {
  if (paleta.efecto === "rapida") {
    return 1.6;  // 60% más rápida
  }
  if (paleta.efecto === "lenta") {
    return 0.5;  // a la mitad de velocidad
  }
  return 1;
}

// Cuánto peor apunta la computadora según su efecto: 1 = normal.
// Con la paleta chica se pone "nerviosa" y apunta 2,5 veces peor. Sin esto, en las dificultades
// altas casi no se notaba, porque apunta tan bien que igual le pega con el centro de la paleta.
// (Medido con 3.000 tiros: en Imposible, con la paleta chica bajaba solo de 96% a 92%;
// ahora baja a 66%, casi igual que con la paleta lenta.)
function multiplicadorError(paleta) {
  if (paleta.efecto === "chica") {
    return 2.5;
  }
  return 1;
}

// Cambia el alto de una paleta sin moverle el centro (crece o se achica hacia los dos lados)
function cambiarAlto(paleta, altoNuevo) {
  const centro = paleta.y + paleta.alto / 2;
  paleta.alto = altoNuevo;
  paleta.y = centro - altoNuevo / 2;
  limitarPaleta(paleta);
}

// Le da un efecto a una paleta. Si ya tenía uno, el nuevo lo reemplaza
function aplicarEfecto(paleta, nombre) {
  if (nombre === "muralla") {
    paleta.muralla = true; // la muralla va aparte: no reemplaza al efecto que ya tenía
    return;
  }
  if (nombre === "pelotaDoble") {
    paleta.pelotaGuardada = true; // también va aparte: la guardas hasta que la tires
    return;
  }
  if (!EFECTOS_LISTOS.includes(nombre)) {
    return; // este efecto todavía no está programado
  }
  quitarEfecto(paleta); // primero sacamos el anterior, si había
  paleta.efecto = nombre;
  paleta.tiempoEfecto = SEGUNDOS_EFECTO;
  if (nombre === "ancha") {
    cambiarAlto(paleta, ALTO_ANCHA);
  }
  if (nombre === "chica") {
    cambiarAlto(paleta, ALTO_CHICA);
  }
}

// Deja la paleta normal otra vez
function quitarEfecto(paleta) {
  paleta.efecto = null;
  paleta.tiempoEfecto = 0;
  cambiarAlto(paleta, ALTO_PALETA);
}

// Descuenta el tiempo de los efectos; cuando se acaba, la paleta vuelve a ser normal
function actualizarEfectos(segundos) {
  const paletas = [jugador, computadora];
  for (let i = 0; i < paletas.length; i++) {
    const paleta = paletas[i];
    if (paleta.efecto !== null) {
      paleta.tiempoEfecto = paleta.tiempoEfecto - segundos;
      if (paleta.tiempoEfecto <= 0) {
        quitarEfecto(paleta);
      }
    }
  }
}

// Lo que se escribe en la cancha para cada efecto
const NOMBRES_EFECTOS = {
  ancha: "Paleta ancha",
  chica: "Paleta chica",
  rapida: "Paleta rápida",
  lenta: "Paleta lenta"
};

// Escribe debajo de cada puntaje el efecto que tiene esa paleta y los segundos que le quedan,
// en verde si es un poder o en rojo si es una desventaja
function dibujarEfectos() {
  const paletas = [jugador, computadora];
  const posicionesX = [ANCHO / 4, (ANCHO * 3) / 4]; // debajo del puntaje de cada lado
  pincel.font = "bold 18px 'Trebuchet MS', Arial, sans-serif";
  pincel.textAlign = "center";
  pincel.textBaseline = "top";
  for (let i = 0; i < paletas.length; i++) {
    const paleta = paletas[i];
    // Juntamos en una lista las líneas que hay que escribir para esta paleta
    const lineas = [];

    if (paleta.efecto !== null) {
      let color = COLOR_DESVENTAJA;
      if (paleta.efecto === "ancha" || paleta.efecto === "rapida") {
        color = COLOR_PODER;
      }
      // Math.ceil redondea hacia arriba: 9,2 segundos se muestra como 10
      lineas.push({ texto: NOMBRES_EFECTOS[paleta.efecto] + " · " + Math.ceil(paleta.tiempoEfecto), color: color });
    }
    if (paleta.muralla) {
      lineas.push({ texto: "Muralla", color: COLOR_PODER });
    }
    if (paleta.pelotaGuardada) {
      lineas.push({ texto: textoPelotaGuardada(paleta), color: COLOR_PODER });
    }

    // Las escribimos una debajo de la otra, separadas por 24 puntos
    for (let j = 0; j < lineas.length; j++) {
      pincel.fillStyle = lineas[j].color;
      pincel.shadowColor = lineas[j].color;
      pincel.shadowBlur = 10;
      pincel.fillText(lineas[j].texto, posicionesX[i], 100 + j * 24);
      pincel.shadowBlur = 0;
    }
  }
}

// Qué dice la línea de la pelota guardada: cómo tirarla, según quién la tiene y el aparato
function textoPelotaGuardada(paleta) {
  // "(pointer: coarse)" pregunta si la pantalla se usa con el dedo (celular o tablet)
  const conDedo = window.matchMedia("(pointer: coarse)").matches;
  if (paleta === computadora && modo !== "dos") {
    return "Pelota x2";              // la computadora la tira sola
  }
  if (conDedo) {
    return "Pelota x2: doble toque";
  }
  if (paleta === jugador) {
    return "Pelota x2: Espacio";
  }
  return "Pelota x2: Enter";
}

// ---------- Íconos de las burbujas ----------
// Dibujos simples hechos con líneas, en blanco con un brillo del color de la burbuja.
// "lapiz" es dónde dibujar: el pincel de la cancha, o el de un dibujito chico (como los de la
// pantalla de información). "x" e "y" son el centro de la burbuja.

function dibujarIcono(lapiz, nombre, x, y, color) {
  lapiz.save(); // guardamos cómo estaba el pincel, para dejarlo igual al final (con restore)
  lapiz.strokeStyle = "#ffffff";
  lapiz.fillStyle = "#ffffff";
  lapiz.lineWidth = 2.5;
  lapiz.lineCap = "round";   // las puntas de las líneas, redondeadas
  lapiz.lineJoin = "round";  // las esquinas, redondeadas
  lapiz.shadowColor = color;
  lapiz.shadowBlur = 8;

  if (nombre === "ancha") {
    // Flecha doble hacia afuera: una línea de arriba a abajo con puntas en los dos extremos
    lapiz.beginPath();
    lapiz.moveTo(x, y - 11);
    lapiz.lineTo(x, y + 11);
    lapiz.moveTo(x - 5, y - 6);   // punta de arriba
    lapiz.lineTo(x, y - 11);
    lapiz.lineTo(x + 5, y - 6);
    lapiz.moveTo(x - 5, y + 6);   // punta de abajo
    lapiz.lineTo(x, y + 11);
    lapiz.lineTo(x + 5, y + 6);
    lapiz.stroke();
  }

  if (nombre === "chica") {
    // Dos flechas que apuntan hacia el centro, y una rayita al medio: "se aprieta"
    lapiz.beginPath();
    lapiz.moveTo(x, y - 12);      // flecha de arriba, apuntando hacia abajo
    lapiz.lineTo(x, y - 3);
    lapiz.moveTo(x - 4, y - 7);
    lapiz.lineTo(x, y - 3);
    lapiz.lineTo(x + 4, y - 7);
    lapiz.moveTo(x, y + 12);      // flecha de abajo, apuntando hacia arriba
    lapiz.lineTo(x, y + 3);
    lapiz.moveTo(x - 4, y + 7);
    lapiz.lineTo(x, y + 3);
    lapiz.lineTo(x + 4, y + 7);
    lapiz.moveTo(x - 7, y);       // la rayita del medio
    lapiz.lineTo(x + 7, y);
    lapiz.stroke();
  }

  if (nombre === "rapida") {
    // Un rayo: una figura en zigzag, rellena
    lapiz.beginPath();
    lapiz.moveTo(x + 3, y - 12);
    lapiz.lineTo(x - 6, y + 2);
    lapiz.lineTo(x - 1, y + 2);
    lapiz.lineTo(x - 3, y + 12);
    lapiz.lineTo(x + 6, y - 2);
    lapiz.lineTo(x + 1, y - 2);
    lapiz.closePath();            // cierra la figura volviendo al primer punto
    lapiz.fill();
  }

  if (nombre === "lenta") {
    // Un caracol: la concha (un círculo con un espiral), el cuerpo abajo y dos antenas
    lapiz.beginPath();
    lapiz.arc(x - 2, y - 1, 7, 0, Math.PI * 2);        // la concha
    lapiz.moveTo(x + 1, y - 1);
    lapiz.arc(x - 2, y - 1, 3, 0, Math.PI * 1.5);      // el espiral de adentro
    lapiz.moveTo(x - 11, y + 7);                        // el cuerpo, una línea abajo
    lapiz.lineTo(x + 10, y + 7);
    lapiz.moveTo(x + 8, y + 7);                         // el cuello y las antenas
    lapiz.lineTo(x + 8, y - 2);
    lapiz.lineTo(x + 6, y - 7);
    lapiz.moveTo(x + 8, y - 2);
    lapiz.lineTo(x + 11, y - 6);
    lapiz.stroke();
  }

  if (nombre === "muralla") {
    // Ladrillos: un rectángulo con 3 filas, y las juntas corridas en cada fila
    lapiz.lineWidth = 2;
    lapiz.strokeRect(x - 11, y - 9, 22, 18);
    lapiz.beginPath();
    lapiz.moveTo(x - 11, y - 3);  // las dos líneas que separan las filas
    lapiz.lineTo(x + 11, y - 3);
    lapiz.moveTo(x - 11, y + 3);
    lapiz.lineTo(x + 11, y + 3);
    lapiz.moveTo(x, y - 9);       // juntas de la fila de arriba
    lapiz.lineTo(x, y - 3);
    lapiz.moveTo(x - 5, y - 3);   // juntas de la fila del medio (corridas)
    lapiz.lineTo(x - 5, y + 3);
    lapiz.moveTo(x + 5, y - 3);
    lapiz.lineTo(x + 5, y + 3);
    lapiz.moveTo(x, y + 3);       // juntas de la fila de abajo
    lapiz.lineTo(x, y + 9);
    lapiz.stroke();
  }

  if (nombre === "pelotaDoble") {
    // Dos pelotitas, una al lado de la otra
    lapiz.beginPath();
    lapiz.arc(x - 6, y + 1, 5, 0, Math.PI * 2);
    lapiz.fill();
    lapiz.beginPath();
    lapiz.arc(x + 6, y - 1, 5, 0, Math.PI * 2);
    lapiz.fill();
  }

  lapiz.restore(); // dejamos el pincel como estaba
}

// El color de una burbuja: verde si trae un poder, rojo si trae una desventaja
function colorDeBurbuja(burbuja) {
  if (burbuja.efecto.esPoder) {
    return COLOR_PODER;
  }
  return COLOR_DESVENTAJA;
}

// Dibuja una burbuja: un círculo transparente con borde brillante, un brillito y su ícono.
// "lapiz" es dónde dibujarla (la cancha o un dibujito de la pantalla de información).
function dibujarUnaBurbuja(lapiz, x, y, efecto) {
  const color = efecto.esPoder ? COLOR_PODER : COLOR_DESVENTAJA; // "? :" = si es poder, verde; si no, rojo

  // El cuerpo: casi transparente (globalAlpha = 0.15 es 15% visible), con borde que brilla
  lapiz.fillStyle = color;
  lapiz.globalAlpha = 0.15;
  lapiz.beginPath();
  lapiz.arc(x, y, RADIO_BURBUJA, 0, Math.PI * 2);
  lapiz.fill();
  lapiz.globalAlpha = 1;
  lapiz.strokeStyle = color;
  lapiz.lineWidth = 2;
  lapiz.shadowColor = color;
  lapiz.shadowBlur = 15;
  lapiz.stroke();
  lapiz.shadowBlur = 0;

  // El brillito: un circulito blanco cerca del borde, arriba a la izquierda, como en las
  // pompas de jabón (pegado al borde, para que no tape el ícono)
  lapiz.fillStyle = "rgba(255, 255, 255, 0.7)";
  lapiz.beginPath();
  lapiz.arc(x - RADIO_BURBUJA * 0.55, y - RADIO_BURBUJA * 0.55, RADIO_BURBUJA * 0.12, 0, Math.PI * 2);
  lapiz.fill();

  // El ícono de adentro, que muestra qué trae la burbuja
  dibujarIcono(lapiz, efecto.nombre, x, y, color);
}

// Dibuja todas las burbujas que están cruzando, y los reventones
function dibujarBurbujas() {
  for (let i = 0; i < burbujas.length; i++) {
    dibujarUnaBurbuja(pincel, burbujas[i].x, burbujas[i].y, burbujas[i].efecto);
  }

  // Los reventones: un anillo que se agranda y se va borrando (en 0,4 segundos)
  for (let i = 0; i < reventones.length; i++) {
    const r = reventones[i];
    const avance = r.tiempo / 0.4; // de 0 (recién reventada) a 1 (ya se borró)
    pincel.globalAlpha = 1 - avance;
    pincel.strokeStyle = r.color;
    pincel.lineWidth = 3;
    pincel.shadowColor = r.color;
    pincel.shadowBlur = 15;
    pincel.beginPath();
    pincel.arc(r.x, r.y, RADIO_BURBUJA * (1 + avance * 1.5), 0, Math.PI * 2);
    pincel.stroke();
    pincel.shadowBlur = 0;
    pincel.globalAlpha = 1;
  }
}

// ---------- Prender o apagar los poderes ----------
// Con los poderes apagados no salen burbujas. Se elige con "Poderes: Sí/No" en el menú de
// inicio o en el de pausa, y el juego lo recuerda en la libreta (como la música).

let sinPoderes = leerDeLaLibreta("poderes") === "no";

const botonPoderes = document.getElementById("boton-poderes");             // menú de inicio
const botonPoderesPausa = document.getElementById("boton-poderes-pausa");  // menú de pausa

// Pone "Sí" o "No" en los dos botones
function actualizarBotonPoderes() {
  let texto = "Poderes: Sí";
  if (sinPoderes) {
    texto = "Poderes: No";
  }
  botonPoderes.textContent = texto;
  botonPoderesPausa.textContent = texto;
}

// Prende o apaga los poderes
function cambiarPoderes() {
  sinPoderes = !sinPoderes;
  if (sinPoderes) {
    anotarEnLaLibreta("poderes", "no");
    // Si había una burbuja cruzando o un efecto puesto, desaparecen
    // (si ya hay una segunda pelota en la cancha, esa sigue: es una pelota, no un efecto)
    burbujas = [];
    dejarPaletaNormal(jugador);
    dejarPaletaNormal(computadora);
  } else {
    anotarEnLaLibreta("poderes", "si");
  }
  relojBurbujas = 0; // al volver a prenderlos, la próxima burbuja sale en 10 segundos
  actualizarBotonPoderes();
}

botonPoderes.addEventListener("click", cambiarPoderes);
botonPoderesPausa.addEventListener("click", cambiarPoderes);
actualizarBotonPoderes(); // al abrir el juego, mostramos lo que estaba elegido

// ---------- Pantalla de información (botón ℹ️) ----------
// Explica las burbujas y los controles. Si se abre en medio de un partido, el juego se pausa.
// Al cerrarla con "Volver" (o Esc), vuelve a lo que estaba antes: el menú de inicio o la pausa.

const menuInfo = document.getElementById("menu-info");
const botonInfo = document.getElementById("boton-info");
let capaAntesDeInfo = null; // el menú que se veía antes de abrir la información

// Lo que se explica de cada burbuja, en el mismo orden que la lista EFECTOS
const EXPLICACIONES = {
  ancha: "<b>Paleta ancha:</b> tu paleta crece (10 s)",
  rapida: "<b>Paleta rápida:</b> se mueve más rápido (10 s)",
  muralla: "<b>Muralla:</b> te salva de un punto",
  pelotaDoble: "<b>Pelota x2:</b> otra pelota, para tirarla cuando quieras",
  chica: "<b>Paleta chica:</b> tu paleta se achica (10 s)",
  lenta: "<b>Paleta lenta:</b> se mueve más lento (10 s)"
};

// Llena la lista de burbujas de la pantalla de información: un dibujito y su explicación.
// Se hace una sola vez, al abrir el juego.
function prepararInfo() {
  const lista = document.getElementById("info-burbujas");
  // Primero los poderes y después las desventajas
  const ordenados = EFECTOS.filter(e => e.esPoder).concat(EFECTOS.filter(e => !e.esPoder));
  for (let i = 0; i < ordenados.length; i++) {
    const efecto = ordenados[i];

    // Un canvas chiquito para dibujar la burbuja, con el mismo dibujo que en la cancha
    const dibujito = document.createElement("canvas");
    dibujito.width = 72;  // con espacio alrededor, para que el brillo no quede cortado
    dibujito.height = 72;
    dibujarUnaBurbuja(dibujito.getContext("2d"), 36, 36, efecto);

    // La explicación, en verde si es poder o en rojo si es desventaja
    const texto = document.createElement("p");
    texto.innerHTML = EXPLICACIONES[efecto.nombre]; // innerHTML entiende las etiquetas como <b>
    texto.className = efecto.esPoder ? "poder" : "desventaja";

    // Los dos juntos en una fila
    const fila = document.createElement("div");
    fila.className = "info-burbuja";
    fila.appendChild(dibujito);
    fila.appendChild(texto);
    lista.appendChild(fila);
  }
}
prepararInfo();

// ¿Está abierta la pantalla de información?
function infoAbierta() {
  return menuInfo.style.display === "flex";
}

function abrirInfo() {
  if (infoAbierta() || tiendaAbierta()) { // con la tienda abierta, no se abre encima
    return;
  }
  pausar(); // si hay un partido andando, se pausa (si no, pausar no hace nada)

  // Escondemos el menú que se estaba viendo, y lo anotamos para mostrarlo de nuevo al volver
  if (enPausa) {
    capaAntesDeInfo = menuPausa;
  } else {
    capaAntesDeInfo = menu;
  }
  capaAntesDeInfo.style.display = "none";

  menuInfo.style.display = "flex";
  menuInfo.scrollTop = 0; // que empiece desde arriba
  // preventScroll: que al darle el foco al botón "Volver" la pantalla no baje hasta él
  document.getElementById("boton-volver-info").focus({ preventScroll: true });
}

function cerrarInfo() {
  menuInfo.style.display = "none";
  capaAntesDeInfo.style.display = "flex";
  // Dejamos listo el botón principal del menú al que volvimos (para seguir con Enter)
  if (capaAntesDeInfo === menuPausa) {
    document.getElementById("boton-continuar").focus();
  } else {
    document.getElementById("boton-normal").focus();
  }
}

botonInfo.addEventListener("click", function () {
  abrirInfo();
});
document.getElementById("boton-volver-info").addEventListener("click", cerrarInfo);

// La tecla I (de "información") también la abre
document.addEventListener("keydown", function (evento) {
  if (evento.key === "i" || evento.key === "I") {
    abrirInfo();
  }
});

// ---------- La tienda de skins ----------
// Las skins se compran una sola vez con monedas y quedan anotadas en la libreta.
// "lista: true" = ya está dibujada y se puede comprar; las demás dicen "Pronto"
// (las vamos a ir terminando en los próximos pasos).

// Las rarezas: su nombre y el color del borde de la tarjeta
const RAREZAS = {
  gratis:     { nombre: "Gratis",         color: "#8fa0c0" },
  comun:      { nombre: "⚪ Común",       color: "#d8dee9" },
  rara:       { nombre: "🔵 Rara",        color: "#3d8bff" },
  epica:      { nombre: "🟣 Épica",       color: "#b46bff" },
  legendaria: { nombre: "🟡 Legendaria",  color: "#ffcf3d" }
};

// Todas las skins, por tipo
const SKINS = {
  paleta: [
    { id: "celeste",      nombre: "Celeste",      rareza: "gratis",     precio: 0,   lista: true },
    { id: "dorada",       nombre: "Dorada",       rareza: "comun",      precio: 50,  lista: true },
    { id: "matrix",       nombre: "Matrix",       rareza: "comun",      precio: 75,  lista: true },
    { id: "hielo",        nombre: "Hielo",        rareza: "rara",       precio: 120, lista: true },
    { id: "arcoiris",     nombre: "Arcoíris",     rareza: "rara",       precio: 200, lista: true },
    { id: "electricidad", nombre: "Electricidad", rareza: "epica",      precio: 350, lista: true },
    { id: "galaxia",      nombre: "Galaxia",      rareza: "epica",      precio: 450, lista: true },
    { id: "lava",         nombre: "Lava",         rareza: "legendaria", precio: 600, lista: true }
  ],
  pelota: [
    { id: "clasica",  nombre: "Clásica",  rareza: "gratis",     precio: 0,   lista: true },
    { id: "pixel",    nombre: "Pixel",    rareza: "comun",      precio: 100, lista: true },
    { id: "estrella", nombre: "Estrella", rareza: "rara",       precio: 120, lista: true },
    { id: "planeta",  nombre: "Planeta",  rareza: "rara",       precio: 200, lista: true },
    { id: "cometa",   nombre: "Cometa",   rareza: "rara",       precio: 250, lista: true },
    { id: "fuego",    nombre: "Fuego",    rareza: "epica",      precio: 350, lista: true },
    { id: "agua",     nombre: "Agua",     rareza: "legendaria", precio: 500, lista: true }
  ],
  tablero: [
    { id: "neon",    nombre: "Neón",          rareza: "gratis",     precio: 0,   lista: true },
    { id: "retro",   nombre: "Retro",         rareza: "comun",      precio: 100, lista: true },
    { id: "espacio", nombre: "Espacio",       rareza: "rara",       precio: 150, lista: true },
    { id: "oceano",  nombre: "Océano",        rareza: "rara",       precio: 200, lista: true },
    { id: "selva",   nombre: "Selva",         rareza: "rara",       precio: 200, lista: true },
    { id: "ciudad",  nombre: "Ciudad neón",   rareza: "epica",      precio: 300, lista: true },
    { id: "volcan",  nombre: "Volcán",        rareza: "epica",      precio: 400, lista: true },
    { id: "aurora",  nombre: "Aurora boreal", rareza: "legendaria", precio: 600, lista: true }
  ]
};

// La paleta de siempre del jugador 2, que solo aparece en la pestaña "Jugador 2"
const SKIN_ROJO = { id: "rojo", nombre: "Rojo", rareza: "gratis", precio: 0, lista: true };

// Lo que dice arriba de cada pestaña
const AYUDA_PESTANAS = {
  paleta: "Tu paleta (la celeste, a la izquierda). Las que dicen 🔊 tienen sonido propio: toca su dibujo.",
  pelota: "La pelota se ve igual para los dos lados. Las que dicen 🔊 tienen sonido propio: toca su dibujo.",
  tablero: "El fondo de la cancha (suena al marcar un punto). Las que dicen 🔊: toca su dibujo.",
  paleta2: "La paleta de Rojo en 2 jugadores. Puede usar las paletas que ya compraste, sin pagar de nuevo."
};

// Las skins que ya compré, anotadas como "tipo:id" (por ejemplo "paleta:lava").
// En la libreta se guardan como texto con JSON (una forma de guardar listas como texto).
let skinsCompradas = [];
try {
  skinsCompradas = JSON.parse(leerDeLaLibreta("skinsCompradas")) || [];
} catch (error) {
  skinsCompradas = []; // si lo anotado está dañado, empezamos sin skins compradas
}

// Busca una skin por su tipo y su id ("paleta2" usa las paletas, más la roja)
function buscarSkin(pestana, id) {
  if (pestana === "paleta2" && id === "rojo") {
    return SKIN_ROJO;
  }
  let tipo = pestana;
  if (pestana === "paleta2") {
    tipo = "paleta";
  }
  return SKINS[tipo].find(function (skin) { return skin.id === id; });
}

// ¿Ya tengo esta skin? Las gratis se tienen siempre
function tengoSkin(tipo, skin) {
  return skin.precio === 0 || skinsCompradas.includes(tipo + ":" + skin.id);
}

// La skin que tengo puesta en cada pestaña. Se lee de la libreta; si lo anotado no sirve
// (no existe, no la tengo o no está lista), queda la de siempre.
const SKIN_DE_SIEMPRE = { paleta: "celeste", pelota: "clasica", tablero: "neon", paleta2: "rojo" };
const skinPuesta = {};
for (const pestana in SKIN_DE_SIEMPRE) {
  const id = leerDeLaLibreta("skin-" + pestana);
  const skin = id && buscarSkin(pestana, id);
  let tipo = pestana;
  if (pestana === "paleta2") {
    tipo = "paleta";
  }
  if (skin && skin.lista && tengoSkin(tipo, skin)) {
    skinPuesta[pestana] = id;
  } else {
    skinPuesta[pestana] = SKIN_DE_SIEMPRE[pestana];
  }
}

// Se pone una skin (y se anota en la libreta para la próxima vez)
function ponerSkin(pestana, id) {
  skinPuesta[pestana] = id;
  anotarEnLaLibreta("skin-" + pestana, id);
}

// Compra una skin: si alcanzan las monedas, se descuentan, se anota y se pone al tiro
function comprarSkin(tipo, skin) {
  if (monedas < skin.precio || tengoSkin(tipo, skin) || !skin.lista) {
    return; // no alcanza, ya la tengo, o todavía no está lista: no hacemos nada
  }
  monedas = monedas - skin.precio;
  anotarEnLaLibreta("monedas", monedas);
  skinsCompradas.push(tipo + ":" + skin.id);
  anotarEnLaLibreta("skinsCompradas", JSON.stringify(skinsCompradas));
  ponerSkin(tipo, skin.id);
  mostrarMonedas();
  sonidoPoder(); // el mismo sonido alegre de agarrar un poder
}

// Dibuja la muestra de una skin en su tarjeta (un dibujito de 240 x 80).
// Por ahora solo sabe dibujar las gratis; las demás muestran un "?" del color de su rareza.
function dibujarMuestra(lapiz, pestana, skin) {
  lapiz.fillStyle = COLOR_FONDO;
  lapiz.fillRect(0, 0, 240, 80);
  lapiz.save();
  lapiz.translate(20, 0); // corremos todo 20 a la derecha, para que quede al centro

  if (!skin.lista) {
    lapiz.fillStyle = RAREZAS[skin.rareza].color;
    lapiz.globalAlpha = 0.6;
    lapiz.font = "bold 50px 'Trebuchet MS', Arial, sans-serif";
    lapiz.textAlign = "center";
    lapiz.textBaseline = "middle";
    lapiz.fillText("?", 100, 43);
    lapiz.globalAlpha = 1;
    lapiz.restore();
    return;
  }

  if (pestana === "paleta" || pestana === "paleta2") {
    // La paleta acostada: giramos el lápiz un cuarto de vuelta y la dibujamos parada,
    // con la misma receta que en la cancha (así se ve igual que cuando juegas)
    lapiz.translate(100, 40);       // al centro del dibujito
    lapiz.rotate(-Math.PI / 2);     // un cuarto de vuelta
    dibujarSkinPaleta(lapiz, skin.id, -8, -65, 16, 130, performance.now() / 1000, true);
  } else if (pestana === "pelota") {
    // La pelota con su estela, con las mismas recetas que en la cancha.
    // Inventamos 24 posiciones en una línea recta hacia la izquierda, como si viniera de allá.
    const tiempo = performance.now() / 1000;
    const puntos = [];
    for (let i = 0; i < 24; i++) {
      puntos.push({ x: 105 - (24 - i) * 4.5, y: 40 + Math.sin(i / 4) * 3 }); // con una curvita
    }
    dibujarSkinEstela(lapiz, skin.id, puntos, 11, tiempo);
    if (skin.id === "agua") {
      // En la tienda, la gota "rebota en el suelo" cada 1,2 segundos y salpica
      dibujarUnCharco(lapiz, { x: 105, y: 51, haciaX: 0, haciaY: -1, inicio: Math.floor(tiempo / 1.2) * 1.2 }, tiempo);
    }
    dibujarSkinPelota(lapiz, skin.id, 105, 40, 11, tiempo);
  } else {
    // Una cancha en miniatura, con la misma receta del tablero que en el juego.
    // La cancha mide 800 x 450 y el dibujito 240 x 80: la achicamos a 0,3 de su tamaño
    // (queda de 240 x 135) y mostramos la franja del medio.
    lapiz.translate(-20, 0);            // deshacemos el corrimiento de arriba: el tablero va de borde a borde
    lapiz.scale(0.3, 0.3);
    lapiz.translate(0, -92);            // subimos un poco, para ver el medio de la cancha
    dibujarSkinTablero(lapiz, skin.id, performance.now() / 1000);
    lapiz.strokeStyle = "rgba(255, 255, 255, 0.15)";
    lapiz.lineWidth = 4;
    lapiz.beginPath();
    lapiz.moveTo(ANCHO / 2, 0);
    lapiz.lineTo(ANCHO / 2, ALTO);
    lapiz.stroke();
    lapiz.fillStyle = COLOR_JUGADOR;
    lapiz.fillRect(24, 170, ANCHO_PALETA * 1.5, 110);
    lapiz.fillStyle = COLOR_COMPUTADORA;
    lapiz.fillRect(ANCHO - 42, 170, ANCHO_PALETA * 1.5, 110);
    lapiz.fillStyle = COLOR_PELOTA;
    lapiz.beginPath();
    lapiz.arc(470, 240, 14, 0, Math.PI * 2);
    lapiz.fill();
  }
  lapiz.restore();
}

const menuTienda = document.getElementById("menu-tienda");
const tiendaSkins = document.getElementById("tienda-skins");
const tiendaPestanas = document.querySelectorAll("#tienda-pestanas button");
let pestanaElegida = "paleta";
let muestras = []; // los dibujitos de las tarjetas que se ven, para animarlos

// Vuelve a dibujar las muestras (se llama en cada vuelta del bucle, con la tienda abierta)
function animarMuestras() {
  muestras.forEach(function (muestra) {
    dibujarMuestra(muestra.lapiz, pestanaElegida, muestra.skin);
  });
}

// Arma las tarjetas de la pestaña elegida
function mostrarTienda() {
  // Marcamos la pestaña elegida
  tiendaPestanas.forEach(function (boton) {
    boton.classList.toggle("elegida", boton.dataset.pestana === pestanaElegida);
  });
  document.getElementById("tienda-ayuda").textContent = AYUDA_PESTANAS[pestanaElegida];

  // Qué skins se muestran: en "Jugador 2", la roja y las paletas (menos la celeste, que es de Celeste)
  let tipo = pestanaElegida;
  let lista;
  if (pestanaElegida === "paleta2") {
    tipo = "paleta";
    lista = [SKIN_ROJO].concat(SKINS.paleta.filter(function (skin) { return skin.id !== "celeste"; }));
  } else {
    lista = SKINS[tipo];
  }

  tiendaSkins.innerHTML = ""; // borramos las tarjetas de antes
  muestras = [];
  lista.forEach(function (skin) {
    const tarjeta = document.createElement("div");
    tarjeta.className = "tarjeta-skin";
    tarjeta.style.setProperty("--rareza", RAREZAS[skin.rareza].color);

    const dibujito = document.createElement("canvas");
    dibujito.width = 240;
    dibujito.height = 80;
    const lapizMuestra = dibujito.getContext("2d");
    dibujarMuestra(lapizMuestra, pestanaElegida, skin);
    muestras.push({ lapiz: lapizMuestra, skin: skin });

    const nombre = document.createElement("div");
    nombre.className = "nombre-skin";
    nombre.textContent = skin.nombre;

    const rareza = document.createElement("div");
    rareza.className = "rareza-skin";
    rareza.textContent = RAREZAS[skin.rareza].nombre;

    // Si la skin tiene sonido propio: un 🔊, y al tocar su dibujo se escucha
    if (SONIDOS_EXCLUSIVOS[skin.id]) {
      rareza.textContent = rareza.textContent + " · 🔊";
      dibujito.classList.add("con-sonido");
      dibujito.title = "Toca para escuchar su sonido";
      dibujito.addEventListener("click", function () {
        prepararSonido(); // por si el sonido todavía no estaba prendido
        if (pestanaElegida === "tablero") {
          ultimoPuntoTablero = performance.now() / 1000; // que la muestra también reaccione
        }
        SONIDOS_EXCLUSIVOS[skin.id]();
      });
    }

    // El botón cambia según lo que pase con la skin
    const boton = document.createElement("button");
    if (skinPuesta[pestanaElegida] === skin.id) {
      boton.textContent = "✔ En uso";
      boton.className = "en-uso";
      tarjeta.classList.add("en-uso");
    } else if (!skin.lista) {
      boton.textContent = "🔒 Pronto";
      boton.disabled = true;
    } else if (tengoSkin(tipo, skin)) {
      boton.textContent = "Usar";
      boton.className = "usar";
      boton.addEventListener("click", function () {
        ponerSkin(pestanaElegida, skin.id);
        mostrarTienda();
      });
    } else if (pestanaElegida === "paleta2") {
      boton.textContent = "🔒 Cómprala";   // primero hay que comprarla en "Paletas"
      boton.disabled = true;
    } else {
      boton.textContent = "🪙 " + skin.precio;
      boton.disabled = monedas < skin.precio; // si no alcanza, el botón queda apagado
      boton.addEventListener("click", function () {
        comprarSkin(tipo, skin);
        mostrarTienda();
      });
    }

    tarjeta.append(dibujito, nombre, rareza, boton);
    tiendaSkins.appendChild(tarjeta);
  });
}

// Al tocar una pestaña, se muestran sus skins
tiendaPestanas.forEach(function (boton) {
  boton.addEventListener("click", function () {
    pestanaElegida = boton.dataset.pestana;
    mostrarTienda();
  });
});

function tiendaAbierta() {
  return menuTienda.style.display === "flex";
}

function abrirTienda() {
  menu.style.display = "none";
  pestanaElegida = "paleta";
  mostrarTienda();
  menuTienda.style.display = "flex";
  menuTienda.scrollTop = 0;
  tiendaPestanas[0].focus({ preventScroll: true });
}

function cerrarTienda() {
  menuTienda.style.display = "none";
  menu.style.display = "";
  document.getElementById("boton-normal").focus();
}

document.getElementById("boton-tienda").addEventListener("click", abrirTienda);
document.getElementById("boton-volver-tienda").addEventListener("click", cerrarTienda);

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

  // ¿La pantalla está en vertical? (la misma pregunta que hace style.css)
  const pantallaVertical = window.matchMedia("(orientation: portrait)").matches;

  // Si giras el celular a vertical en medio de un partido, se pone pausa sola:
  // así, al volver a ponerlo de lado, ves el menú de pausa y sigues cuando estés listo
  if (pantallaVertical) {
    pausar();
  }

  // Las cosas solo se mueven si hay un partido, no está en pausa y la pantalla está de lado;
  // dibujar, siempre
  if (jugando && !enPausa && !pantallaVertical) {
    seguirDedo(jugador, segundos);      // si un dedo (o el mouse) está moviendo una paleta
    seguirDedo(computadora, segundos);  // (la de la derecha solo en modo 2 jugadores)
    moverJugador(segundos);
    // La paleta de la derecha la mueve la computadora, o el jugador Rojo en modo 2 jugadores
    if (modo === "dos") {
      moverJugadorRojo(segundos);
    } else {
      moverComputadora(segundos);
      // La computadora tira su pelota guardada apenas puede
      if (computadora.pelotaGuardada) {
        lanzarPelotaExtra(computadora);
      }
    }
    moverPelota(pelota, segundos);
    if (pelotaExtra !== null) {
      moverPelota(pelotaExtra, segundos); // la segunda pelota, si hay una
    }
    guardarEstela();
    moverBurbujas(segundos);
  }
  dibujar();
  if (tiendaAbierta()) {
    animarMuestras(); // las skins de la tienda se mueven
  }

  requestAnimationFrame(bucle); // pide al navegador la siguiente vuelta
}

requestAnimationFrame(bucle); // ¡arranca el juego!
