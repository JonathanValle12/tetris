// Qué acción hace cada tecla
const TECLAS = {
    ArrowLeft: 'izquierda',
    KeyA: 'izquierda',
    ArrowRight: 'derecha',
    KeyD: 'derecha',
    ArrowDown: 'abajo',
    KeyS: 'abajo',
    ArrowUp: 'rotar',
    KeyW: 'rotar',
    Space: 'soltar',
    KeyP: 'pausa',
    KeyM: 'silencio'
};

// Acciones que se repiten mientras se mantiene el botón pulsado
const REPETIBLES = ['izquierda', 'derecha', 'abajo'];

const RETARDO_INICIAL = 220;
const RETARDO_REPETICION = 70;

class Controls {

    constructor(game) {
        this.game = game; // Referencia al juego

        this.teclasPulsadas = new Set(); // Teclas que están pulsadas ahora mismo
        this.repeticion = null; // Temporizador de la repetición de los botones

        document.addEventListener('keydown', (e) => this.alPulsarTecla(e));
        document.addEventListener('keyup', (e) => this.alSoltarTecla(e));

        document.querySelectorAll('[data-accion]').forEach(boton => this.prepararBoton(boton));

        window.addEventListener('blur', () => {
            this.teclasPulsadas.clear();
            this.detenerRepeticion();
            document.querySelectorAll('[data-accion].activa').forEach(el => el.classList.remove('activa'));
        });
    }

    alPulsarTecla(e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const accion = TECLAS[e.code];
        if (!accion) return;

        // Marca la tecla en pantalla aunque el juego no esté en marcha
        this.teclasPulsadas.add(e.code);
        this.resaltar(accion, true);

        if (!this.game.isPlaying || this.game.gameOver) return;

        // Evita que las flechas y el espacio muevan la página
        e.preventDefault();

        // Rotar, soltar y pausar solo una vez por pulsación (no al mantener la tecla)
        if (e.repeat && !REPETIBLES.includes(accion)) return;

        this.game.ejecutar(accion);
    }

    alSoltarTecla(e) {
        const accion = TECLAS[e.code];
        if (!accion) return;

        this.teclasPulsadas.delete(e.code);

        // Solo se apaga si no queda otra tecla de la misma acción pulsada(flecha y letra)
        const sigueActiva = Object.keys(TECLAS).some(code => TECLAS[code] === accion && this.teclasPulsadas.has(code));

        if (!sigueActiva) {
            this.resaltar(accion, false);
        }
    }

    prepararBoton(boton) {
        const accion = boton.dataset.accion;

        boton.addEventListener('pointerdown', e => {
            e.preventDefault();
            boton.setPointerCapture(e.pointerId);

            this.resaltar(accion, true);
            this.game.ejecutar(accion);
            this.iniciarRepeticion(accion);
        });

        const soltar = () => {
            this.detenerRepeticion();
            this.resaltar(accion, false);
        };

        boton.addEventListener('pointerup', soltar);
        boton.addEventListener('pointercancel', soltar);
        boton.addEventListener('lostpointercapture', soltar);

        // Evita el menú que sale al mantener pulsado en el móvil
        boton.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    // Repite la acción mientras se mantiene pulsado el botón
    iniciarRepeticion(accion) {
        this.detenerRepeticion();

        if (!REPETIBLES.includes(accion)) return;

        const repetir = () => {
            this.game.ejecutar(accion);
            this.repeticion = setTimeout(repetir, RETARDO_REPETICION);
        };

        this.repeticion = setTimeout(repetir, RETARDO_INICIAL);
    }

    detenerRepeticion() {
        clearTimeout(this.repeticion);
        this.repeticion = null;
    }

    // Marca o desmarca en pantalla el botón de una acción
    resaltar(accion, activo) {
        document.querySelectorAll(`[data-accion="${accion}"]`).forEach(el => {
            el.classList.toggle('activa', activo);
        })
    }
}

export default Controls;