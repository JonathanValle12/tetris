class Modal {

    constructor(game) {

        this.game = game; // Referencia al juego
    }

    // Ocultar el menú
    ocultar() {
        document.getElementById('contenedor-menu').style.display = "none";
    }

    obtenerRecord() {
        return this.game.guardado.obtenerRecord(this.game.nivelInicio);
    }

    mostrarRecord() {
        document.getElementById('record-punts').textContent = this.obtenerRecord().toLocaleString('es-ES', { useGrouping: 'always' });
    }

    // Función para registrar la puntuación del jugador
    registrar_puntuacion() {

        this.game.guardado.registrarRecord(this.game.nivelInicio, this.game.puntos);

        this.mostrarRecord();
    }

    updateModalContent(estado) {
        const contenedor = document.getElementById('contenedor-menu');

        contenedor.style.display = "flex";
        const t = contenedor.querySelector('#menu-titulo');
        const m = contenedor.querySelector('#menu-mensaje');
        const b = contenedor.querySelector('#start');

        document.getElementById('ajuste-nivel').style.display = estado === 'pausa' ? 'none' : '';

        const config = {
            inicio: {
                titulo: "Tetris",
                mensaje: 'Presiona "Comenzar Juego"',
                boton: "Comenzar Juego"
            },
            pausa: {
                titulo: "Pausado",
                mensaje: "Presiona 'P' o el botón para reanudar",
                boton: "Reanudar"
            },
            fin: {
                titulo: "Fin de partida",
                mensaje: `Puntuación final: ${this.game.puntos}`,
                boton: "Jugar de nuevo"
            }
        }

        const { titulo, mensaje, boton } = config[estado];
        t.textContent = titulo;
        m.textContent = mensaje;
        b.textContent = boton;
    }
}

export default Modal;