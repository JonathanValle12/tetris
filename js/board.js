
class Board {

    constructor(game) {
        this.game = game; // Referencia al juego

        this.crearSiguiente();
    }

    // Configuración del lienzo del juego
    canva() {
        // Obtención del lienzo y su contexto
        this.canvas = document.querySelector("canvas");
        this.context = this.canvas.getContext("2d");

        // Establece las dimensiones del lienzo según el tamaño del juego
        this.canvas.width = this.game.size * this.game.width
        this.canvas.height = this.game.size * this.game.height

        // Dibuja un fondo en el lienzo
        this.context.fillStyle = '#111827'
        this.context.fillRect(0, 0, this.canvas.width, this.canvas.height)
    }

    // Tamaño de cada celda del tablero
    get cellSize() {
        return Math.min(this.canvas.width / this.game.width, this.canvas.height / this.game.height);
    }

    // Inicializa el tablero del juego
    // Cada celda es 0 (vacia) o el color de la pieza que la ocupa
    inicialitzeBoard() {
        this.board = Array.from({ length: this.game.height }, () => Array(this.game.width).fill(0));
    }

    // Dibuja el tablero en el lienzo
    draw() {
        // Dibuja un fondo en el lienzo
        this.context.fillStyle = '#111827';
        this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);

        let convert = this.cellSize;

        // Recorrer el tablero y dibujar cada celda
        this.board.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    // Dibujar una celda activa con el color correspondiente
                    this.context.fillStyle = value;
                    this.context.fillRect(x * convert, y * convert, convert, convert);
                }

                // Dibuja el borde de cada celda
                this.context.strokeStyle = '#1F2937';
                this.context.strokeRect(x * convert, y * convert, convert, convert);
            })
        })
    }

    // Limpia las filas completas del tablero y devuelve cuántas ha limpiado
    limpiarFila() {
        let limpiadas = 0;

        let i = this.game.height - 1;

        // Itera sobre todas las filas del tablero
        while (i >= 0) {
            // Verifica si la fila está completa (todos las celdas ocupadas)
            if (this.board[i].every(celda => celda)) {
                // Elimina la fila completa y agrega una nueva fila vacía en la parte superior
                this.board.splice(i, 1);
                this.board.unshift(Array(this.game.width).fill(0));
                limpiadas++;
            } else {
                i--;
            }
        }
        return limpiadas;
    }

    // Guarda el recuadro de la pieza siguiente y lo deja vacio
    crearSiguiente() {
        this.contenedorSiguiente = document.getElementById("contenedorPieza");
        this.contenedorSiguiente.innerHTML = "";
    }

    // Dibuja la pieza siguiente en el recuadro
    mostrarSiguiente(pieza) {
        const contenedor = this.contenedorSiguiente;
        contenedor.innerHTML = "";

        if (!pieza) return;

        // Tantas columnas como ancho tenga la pieza
        contenedor.style.gridTemplateColumns = `repeat(${pieza.piece[0].length}, auto)`;

        // El brillo del recuadro toma el color de la pieza
        contenedor.parentElement.style.setProperty("--pieza", pieza.color);

        pieza.piece.forEach(row => {
            row.forEach(value => {
                const celda = document.createElement("div");
                celda.classList.add("cell");

                if (value) {
                    celda.classList.add("active");
                    celda.style.backgroundColor = pieza.color;
                }

                contenedor.appendChild(celda);
            });
        });
    }
}

export default Board;