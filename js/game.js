import Board from './board.js';
import Modal from './modal.js';
import Pieces from './pieces.js';
import Controls from './controls.js';
import Guardado from './guardado.js';

// Puntos según las filas limpiadas de golpe (se multiplican por el nivel)
const PUNTOS_POR_FILA = [0, 100, 300, 500, 800];

// Cada cuántas filas se sube de nivel
const FILAS_POR_NIVEL = 10;

// Niveles con los que se puede empezar (Normal, Rápido y Experto)
const NIVELES_INICIO = [1, 4, 7];

// Milisegundos que tarda la pieza en bajar una casilla
const VELOCIDAD_INICIAL = 1000;
const VELOCIDAD_MINIMA = 100;
const FACTOR_POR_NIVEL = 0.8;

export default class Game {

    constructor(width, height, size) {

        this.width = width;
        this.height = height;
        this.size = size;

        // Instancias de clases
        this.board = new Board(this);
        this.modal = new Modal(this);
        this.pieces = new Pieces(this, this.board, this.modal);

        this.isPlaying = false;
        this.paused = false; // Variable si se ha indicado si el juego esta pausado o no
        this.timer = false; // Variable para almacenar el identificador del temporizador
        this.gameOver = false;

        this.puntos = 0;
        this.lineas = 0;

        this.guardado = new Guardado();
        this.nivelInicio = NIVELES_INICIO.includes(this.guardado.nivelInicio) ? this.guardado.nivelInicio : 1;
        this.nivel = this.nivelInicio;
        this.sonido = this.guardado.sonido;

        // Inicialización del tablero
        this.board.canva();
        this.board.inicialitzeBoard();
        this.modal.mostrarRecord();
        this.actualizarMarcador();

        // Reproducción de música
        this.audio = new Audio("song/song.mp3");
        this.audio.loop = true;
        this.sonidoColocar = new Audio("song/colocar.mp3");
        this.sonidoColocar.volume = 0.5;

        this.prepararAjustes();

        // Los controles (teclado y botones de la pantalla) se crean una sola vez
        this.controls = new Controls(this);

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.isPlaying && !this.paused && !this.gameOver) {
                this.togglePause();
            }
        });
    }

    // Tiempo entre cada bajada automática, cada vez más rápido
    get velocidad() {
        return Math.max(VELOCIDAD_MINIMA, VELOCIDAD_INICIAL * Math.pow(FACTOR_POR_NIVEL, this.nivel - 1));
    }

    // Botones de ajustes del menú: sonido y nivel de inicio
    prepararAjustes() {
        document.getElementById('boton-sonido').addEventListener('click', (e) => {
            this.alternarSonido();
            e.currentTarget.blur();
        });

        document.querySelectorAll('[data-inicio]').forEach(boton => {
            boton.addEventListener('click', (e) => {
                this.elegirNivelInicio(Number(boton.dataset.inicio));
                e.currentTarget.blur();
            });
        });

        this.aplicarSonido();
    }

    // Activa o silencia la música y el efecto, y lo recuerda
    alternarSonido() {
        this.sonido = !this.sonido;
        this.guardado.sonido = this.sonido;
        this.aplicarSonido();
    }

    aplicarSonido() {
        this.audio.muted = !this.sonido;
        this.sonidoColocar.muted = !this.sonido;

        this.mostrarAjustes();
    }

    elegirNivelInicio(nivel) {
        this.nivelInicio = nivel;
        this.guardado.nivelInicio = nivel;

        // Cada modo tiene su propio récord
        this.modal.mostrarRecord();

        // Antes de empezar, el marcador ya enseña el nivel elegido
        if (!this.isPlaying && !this.gameOver) {
            this.nivel = nivel;
            this.actualizarMarcador();
        }

        this.mostrarAjustes();
    }

    // Pone al día el texto del botón de sonido y marca el nivel elegido
    mostrarAjustes() {
        const boton = document.getElementById('boton-sonido');

        boton.textContent = this.sonido ? 'Sonido: sí' : 'Sonido: no';
        boton.classList.toggle('apagado', !this.sonido);

        const tecla = document.getElementById('silenciar');

        tecla.classList.toggle('silenciado', !this.sonido);
        tecla.querySelector('span').textContent = this.sonido ? 'Sonido' : 'Silenciado';

        document.querySelectorAll('[data-inicio]').forEach(b => {
            b.classList.toggle('elegido', Number(b.dataset.inicio) === this.nivelInicio);
        });
    }

    iniciarPartida() {
        clearTimeout(this.timer);

        this.isPlaying = true;
        this.paused = false;
        this.gameOver = false;
        this.puntos = 0;
        this.lineas = 0;
        this.nivel = this.nivelInicio;

        // Reset de tablero y piezas
        this.board.inicialitzeBoard();
        this.pieces.reiniciar();

        this.modal.ocultar();

        this.actualizarMarcador();
        this.dibujar();

        // Música desde el principio
        this.audio.currentTime = 0;
        this.audio.play().catch(() => { });

        this.programarCaida();
    }

    // Botón del menú: reanuda si está pausado y si no, empieza una partida
    alPulsarBoton() {
        if (this.paused) {
            this.togglePause();
        } else {
            this.iniciarPartida();
        }
    }

    ejecutar(accion) {
        if (!this.isPlaying || this.gameOver) return;

        if (accion === 'pausa') {
            this.togglePause();
            return;
        }

        if (accion === 'silencio') {
            this.alternarSonido();
            return;
        }

        if (this.paused) return;

        switch (accion) {
            case 'izquierda':
                this.pieces.mover(-1, 0);
                break;
            case 'derecha':
                this.pieces.mover(1, 0);
                break;
            case 'rotar':
                this.pieces.rotar();
                break;
            case 'abajo':
                // Si ya no puede bajar más, se deja la pieza
                if (this.pieces.mover(0, 1)) {
                    this.puntos++;
                    this.actualizarMarcador();
                } else {
                    this.bloquearPieza();
                }
                break;
            case 'soltar':
                // Baja la pieza hasta el fondo: 2 puntos por casilla
                this.puntos += this.pieces.caidaRapida() * 2;
                this.bloquearPieza();
                break;
        }

        if (!this.gameOver) {
            this.dibujar();
        }
    }

    // Deja la pieza en el tablero, suma puntos y saca la siguiente
    bloquearPieza() {
        this.sonidoColocar.currentTime = 0;
        this.sonidoColocar.play().catch(() => { });

        const filas = this.pieces.fijar();

        if (filas > 0) {
            this.puntos += PUNTOS_POR_FILA[filas] * this.nivel;
            this.lineas += filas;
            this.nivel = this.nivelInicio + Math.floor(this.lineas / FILAS_POR_NIVEL);
        }

        this.actualizarMarcador();

        // Si la nueva pieza no cabe, se acaba la partida
        if (!this.pieces.nuevaPieza()) {
            this.terminarPartida();
            return;
        }

        this.programarCaida();
    }

    // Baja la pieza una casilla de forma automática
    caer() {
        if (!this.isPlaying || this.paused || this.gameOver) return;

        if (!this.pieces.mover(0, 1)) {
            this.bloquearPieza();
        } else {
            this.programarCaida();
        }

        if (!this.gameOver) {
            this.dibujar();
        }
    }

    // Programar la siguiente bajada automática
    programarCaida() {
        clearTimeout(this.timer);

        if (this.paused || this.gameOver) return;

        this.timer = setTimeout(() => this.caer(), this.velocidad);
    }

    togglePause() {
        if (!this.isPlaying || this.gameOver) return;

        this.paused = !this.paused;

        if (this.paused) {
            clearTimeout(this.timer);
            this.audio.pause();
            this.modal.updateModalContent("pausa");
        } else {
            this.modal.ocultar();
            this.audio.play().catch(() => { });
            this.programarCaida();
        }
    }

    terminarPartida() {
        this.gameOver = true;
        this.isPlaying = false;
        clearTimeout(this.timer);

        this.dibujar();
        this.modal.updateModalContent("fin");
        this.modal.registrar_puntuacion();
        this.audio.pause();
    }

    // Redibuja el tablero y la pieza actual
    dibujar() {
        this.board.draw();
        this.pieces.drawPiece();
    }

    actualizarMarcador() {
        const record = this.modal.obtenerRecord();
        const enNivel = this.lineas % FILAS_POR_NIVEL;


        document.getElementById('puntuacion').textContent = this.puntos.toLocaleString('es-ES', { useGrouping: 'always' });
        document.getElementById('nivel').textContent = this.nivel;
        document.getElementById('lineas').textContent = this.lineas;
        document.getElementById('faltan').textContent = FILAS_POR_NIVEL - enNivel;

        // Barra del nivel
        document.getElementById('barra-nivel').style.width = `${enNivel * 100 / FILAS_POR_NIVEL}%`;
        document.getElementById('texto-nivel').textContent = `${enNivel} / ${FILAS_POR_NIVEL}`;

        // Barra del récord: si ya lo has superado, se muestra completa
        const superado = this.puntos > record;
        const porcentaje = record > 0 ? Math.min(100, Math.floor(this.puntos * 100 / record)) : 0;

        document.getElementById('barra-record').style.width = `${superado ? 100 : porcentaje}%`;
        document.getElementById('texto-record-izq').textContent = superado ? '¡Nuevo récord!' : 'Hacia tu récord';
        document.getElementById('texto-record').textContent = `${superado ? 100 : porcentaje}%`;
    }
}

// Instanciar nuevo juego con las dimensiones y tamaño
const juego = new Game(10, 20, 32);

// Evento click para inciar el juego
document.getElementById("start").addEventListener("click", (e) => {
    juego.alPulsarBoton();
    e.currentTarget.blur();
});

document.getElementById('reiniciar').addEventListener('click', (e) => {
    juego.iniciarPartida();
    e.currentTarget.blur();
})