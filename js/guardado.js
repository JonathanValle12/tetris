
const CLAVE = 'tetris';

class Guardado {
    
    constructor() {
        this.datos = this.cargar();
    }

    // ------------ Lo que guarda el juego ----------------

    // Récord e un nivel de inicio (0 si todavia no hay)
    obtenerRecord(nivelInicio) {
        return this.datos.records[nivelInicio] || 0;
    }

    // Guardar la puntuación solo si supera el récord de ese nivel de inicio
    registrarRecord(nivelInicio, puntos) {
        if (puntos <= this.obtenerRecord(nivelInicio)) return;

        this.datos.records[nivelInicio] = puntos;
        this.guardar();
    }

    get sonido() {
        return this.datos.sonido;
    }

    set sonido(activado) {
        this.datos.sonido = activado;
        this.guardar();
    }

    get nivelInicio() {
        return this.datos.nivelInicio;
    }

    set nivelInicio(nivel) {
        this.datos.nivelInicio = nivel;
        this.guardar();
    }

    // --------- Lectura y escritura en localStorage ----------

    cargar() {
        const guardado = this.leer(CLAVE);

        return { ...this.porDefecto(), ...guardado, records: { ...guardado?.records }};
    }

    porDefecto() {
        return { records: {}, sonido: true, nivelInicio: 1 };
    }

    leer(clave) {
        try {
            return JSON.parse(localStorage.getItem(clave));
        } catch {
            return null;
        }
    }

    guardar() {
        try {
            localStorage.setItem(CLAVE, JSON.stringify(this.datos));
        } catch {
            // Si el navegador no deja guardar, el juego sigue funcionando igual
        }
    }
}

export default Guardado;