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

// Cómo juega la computadora en cada dificultad (para que no sea perfecta):
// - velocidad: qué tan rápido mueve su paleta (la mía se mueve a 420)
// - lineaReaccion: empieza a seguir la pelota cuando pasa esta línea
//   (más cerca de ella = reacciona más tarde)
// - error: cuánto puede equivocarse al apuntar, hacia arriba o abajo (más grande = menos precisa)
const DIFICULTADES = {
  facil:   { velocidad: 160, lineaReaccion: ANCHO * 0.6, error: 70 },
  normal:  { velocidad: 200, lineaReaccion: ANCHO * 0.5, error: 55 },
  dificil: { velocidad: 260, lineaReaccion: ANCHO * 0.35, error: 35 }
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
const LARGO_ESTELA = 12; // cuántas posiciones recordamos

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

// Dibuja la estela: círculos amarillos que se achican y se apagan
function dibujarEstela() {
  pincel.fillStyle = COLOR_PELOTA;
  for (let i = 0; i < estela.length; i++) {
    // "parte" va de casi 0 (la posición más vieja) a 1 (la más nueva)
    const parte = (i + 1) / estela.length;
    pincel.globalAlpha = parte * 0.4;         // las viejas son más transparentes
    pincel.beginPath();
    pincel.arc(estela[i].x, estela[i].y, pelota.radio * parte, 0, Math.PI * 2); // y más chicas
    pincel.fill();
  }
  pincel.globalAlpha = 1; // volvemos a dibujar sin transparencia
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
  dibujarPaleta(jugador, COLOR_JUGADOR);
  dibujarPaleta(computadora, colorDerecha);
  dibujarEstela(); // la estela va antes, para que quede detrás de la pelota
  dibujarPelota();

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

  menu.style.display = "none";       // escondemos el menú
  botonPausa.style.display = "flex"; // y mostramos el botón de pausa
  jugando = true;
}

const menuTitulo = document.getElementById("menu-titulo");
const menuTexto = document.getElementById("menu-texto");

// Revisa si alguien llegó a los puntos para ganar
function revisarFinDelPartido() {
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

  // El resultado final y la invitación a jugar de nuevo
  menuTexto.textContent = "Resultado: " + jugador.puntos + " - " + computadora.puntos +
    ". Elige cómo jugar de nuevo";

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
  menuPausa.style.display = "flex";  // mostramos el menú de pausa
  botonPausa.style.display = "none"; // escondemos el botón ⏸ (ya estamos en pausa)
  document.getElementById("boton-continuar").focus(); // con Enter se sigue jugando
}

// Sigue el partido justo donde quedó
function continuar() {
  enPausa = false;
  menuPausa.style.display = "none";
  botonPausa.style.display = "flex";
  document.activeElement.blur(); // ningún botón queda "seleccionado"
}

// Deja el partido y vuelve a la pantalla de dificultades
function volverAlInicio() {
  enPausa = false;
  jugando = false;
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
  cambiarSilencio(); // el mismo interruptor que el botón 🔊
});

// Las teclas Esc y P ponen pausa, y si ya está en pausa, siguen jugando
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape" || evento.key === "p" || evento.key === "P") {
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
  paleta.y = yDedo - ALTO_PALETA / 2;
  limitarPaleta(paleta);
}

// Al tocar la cancha: anotamos qué paleta mueve este dedo, y la paleta salta a su altura
cancha.addEventListener("pointerdown", function (evento) {
  const paleta = paletaDondeTocaste(evento);
  dedos[evento.pointerId] = paleta;
  cancha.setPointerCapture(evento.pointerId); // seguimos al dedo aunque salga de la cancha
  moverPaletaConDedo(paleta, evento);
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

// ¿El sonido está silenciado?
let silencio = leerDeLaLibreta("silencio") === "si";

const botonSonido = document.getElementById("boton-sonido");
const botonEfectos = document.getElementById("boton-efectos"); // el del menú de pausa

// Pone en los botones lo que corresponde: 🔊 / "Sí" con sonido, 🔇 / "No" en silencio
function actualizarBotonSonido() {
  if (silencio) {
    botonSonido.textContent = "🔇";
    botonSonido.setAttribute("aria-label", "Activar sonido"); // para lectores de pantalla
    botonEfectos.textContent = "Efectos de sonido: No";
  } else {
    botonSonido.textContent = "🔊";
    botonSonido.setAttribute("aria-label", "Silenciar sonido");
    botonEfectos.textContent = "Efectos de sonido: Sí";
  }
}

// Si había sonido lo silencia, y si estaba en silencio lo activa
function cambiarSilencio() {
  silencio = !silencio; // "!" da vuelta el valor: true pasa a false y false a true
  if (silencio) {
    anotarEnLaLibreta("silencio", "si"); // lo anotamos en la libreta del navegador
  } else {
    anotarEnLaLibreta("silencio", "no");
  }
  actualizarBotonSonido();
}

// Al hacer clic o tocar el botón
botonSonido.addEventListener("click", function () {
  cambiarSilencio();
  botonSonido.blur(); // le quitamos la "atención" al botón, para que la barra espaciadora no lo vuelva a apretar
});

// Al apretar la tecla M (de "mudo")
document.addEventListener("keydown", function (evento) {
  if (evento.key === "m" || evento.key === "M") {
    cambiarSilencio();
  }
});

actualizarBotonSonido(); // al abrir el juego, mostramos el dibujo correcto

// Prende el equipo de sonido (se llama al apretar un botón del menú)
function prepararSonido() {
  if (audio === null) {
    // webkitAudioContext es el nombre antiguo, para iPhones viejos
    const EquipoDeSonido = window.AudioContext || window.webkitAudioContext;
    audio = new EquipoDeSonido();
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
  if (audio === null || silencio) {
    return; // si el sonido no está prendido o está silenciado, no hacemos nada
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

  // Si la pelota viene hacia ella y ya pasó la línea de reacción, la sigue (con su error)
  if (pelota.velocidadX > 0 && pelota.x > dificultad.lineaReaccion) {
    objetivo = pelota.y + errorPunteria;
  }

  // Avanza hacia el objetivo, pero nunca más rápido que su velocidad máxima
  const centro = computadora.y + ALTO_PALETA / 2;
  const distancia = objetivo - centro;          // positiva = tiene que bajar, negativa = subir
  const pasoMaximo = dificultad.velocidad * segundos;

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
    paleta.y = paleta.y - VELOCIDAD_PALETA * segundos;
  }
  if (bajar) {
    paleta.y = paleta.y + VELOCIDAD_PALETA * segundos;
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
function tocaPaleta(paleta) {
  return (
    pelota.x - pelota.radio < paleta.x + ANCHO_PALETA && // el lado izquierdo de la pelota pasó el lado derecho de la paleta
    pelota.x + pelota.radio > paleta.x &&                // el lado derecho de la pelota pasó el lado izquierdo de la paleta
    pelota.y + pelota.radio > paleta.y &&                // la pelota no está más arriba que la paleta
    pelota.y - pelota.radio < paleta.y + ALTO_PALETA     // la pelota no está más abajo que la paleta
  );
}

// Hace rebotar la pelota en una paleta.
// "direccion" es 1 para mandarla a la derecha y -1 para mandarla a la izquierda.
function rebotarEnPaleta(paleta, direccion) {
  // ¿Dónde pegó la pelota? -1 = punta de arriba, 0 = centro, 1 = punta de abajo
  const centroPaleta = paleta.y + ALTO_PALETA / 2;
  let impacto = (pelota.y - centroPaleta) / (ALTO_PALETA / 2);
  if (impacto < -1) {
    impacto = -1;
  }
  if (impacto > 1) {
    impacto = 1;
  }

  // El ángulo de salida: 0 en el centro, hasta 60 grados en las puntas
  const angulo = impacto * (Math.PI / 3); // Math.PI / 3 son 60 grados

  // La rapidez de la pelota sube un poquito con cada golpe, hasta un máximo
  let rapidez = Math.hypot(pelota.velocidadX, pelota.velocidadY) * ACELERACION;
  if (rapidez > RAPIDEZ_MAXIMA) {
    rapidez = RAPIDEZ_MAXIMA;
  }
  pelota.velocidadX = direccion * rapidez * Math.cos(angulo);
  pelota.velocidadY = rapidez * Math.sin(angulo);
}

// Mueve la pelota un poquito. "segundos" es el tiempo desde la vuelta anterior.
function moverPelota(segundos) {
  pelota.x = pelota.x + pelota.velocidadX * segundos;
  pelota.y = pelota.y + pelota.velocidadY * segundos;

  // Rebote en el borde de arriba
  if (pelota.y - pelota.radio < 0) {
    pelota.y = pelota.radio;                       // la dejamos justo en el borde
    pelota.velocidadY = Math.abs(pelota.velocidadY); // ahora va hacia abajo
    sonidoPared();
  }

  // Rebote en el borde de abajo
  if (pelota.y + pelota.radio > ALTO) {
    pelota.y = ALTO - pelota.radio;
    pelota.velocidadY = -Math.abs(pelota.velocidadY); // ahora va hacia arriba
    sonidoPared();
  }

  // Rebote en mi paleta (solo si la pelota viene hacia la izquierda)
  if (pelota.velocidadX < 0 && tocaPaleta(jugador)) {
    pelota.x = jugador.x + ANCHO_PALETA + pelota.radio; // la dejamos justo delante de la paleta
    rebotarEnPaleta(jugador, 1);                        // y la mandamos a la derecha
    sonidoPaleta();
    nuevoErrorComputadora(); // la computadora apunta distinto en cada jugada
  }

  // Rebote en la paleta de la computadora (solo si la pelota viene hacia la derecha)
  if (pelota.velocidadX > 0 && tocaPaleta(computadora)) {
    pelota.x = computadora.x - pelota.radio;
    rebotarEnPaleta(computadora, -1);                   // la mandamos a la izquierda
    sonidoPaleta();
  }

  // Si sale por la izquierda: punto para la derecha (la computadora o Rojo),
  // y la pelota sale hacia la izquierda, porque Celeste perdió el punto
  if (pelota.x + pelota.radio < 0) {
    computadora.puntos = computadora.puntos + 1;
    if (modo === "dos") {
      sonidoPuntoMio();          // en 2 jugadores siempre gana alguien: suena la "carga"
    } else {
      sonidoPuntoComputadora();  // contra la computadora, perder suena a "apagón"
    }
    reiniciarPelota(-1);
    revisarFinDelPartido();
  }

  // Si sale por la derecha: punto para mí,
  // y la pelota sale hacia la computadora
  if (pelota.x - pelota.radio > ANCHO) {
    jugador.puntos = jugador.puntos + 1;
    sonidoPuntoMio();
    reiniciarPelota(1);
    revisarFinDelPartido();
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
    moverJugador(segundos);
    // La paleta de la derecha la mueve la computadora, o el jugador Rojo en modo 2 jugadores
    if (modo === "dos") {
      moverJugadorRojo(segundos);
    } else {
      moverComputadora(segundos);
    }
    moverPelota(segundos);
    guardarEstela();
  }
  dibujar();

  requestAnimationFrame(bucle); // pide al navegador la siguiente vuelta
}

requestAnimationFrame(bucle); // ¡arranca el juego!
