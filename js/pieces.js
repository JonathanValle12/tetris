// Piezas disponibles (cada una con su color y su forma)
const PIEZAS = [
    { color: 'red', piece: [[1, 1], [1, 1]] },
    { color: 'blue', piece: [[1, 1, 1, 1]] },
    { color: 'orange', piece: [[1, 0], [1, 1], [1, 0]] },
    { color: 'yellow', piece: [[1, 1, 1], [0, 0, 1]] },
    { color: 'purple', piece: [[1, 1, 1], [1, 0, 0]] },
    { color: 'green', piece: [[0, 1, 1], [1, 1, 0]] },
    { color: 'cyan', piece: [[1, 1, 0], [0, 1, 1]] }
];

// Desplazamientos [x, y] que se prueban al rotar si la pieza no cabe
const AJUSTES_ROTACION = [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [-3, 0], [3, 0], [0, -1], [0, -2]];

class Pieces {
    constructor(game, board, modal) {

        this.game = game; // Referencia al juego
        this.board = board; // Referencia al tablero

        this.bolsa = [] // Piezas que quedan por salir
        this.positionPiece = { x: 6, y: 0 }; // Posición inicial de la pieza
        this.currentPieces = null; // Pieza actual
        this.siguiente = null // Pieza que saldrá después
    }

    // Saca una pieza de la bolsa; cuando se vacia, se rellena y se mezcla
    // Así salen las 7 piezas antes de que se repita ninguna
    sacarDeLaBolsa() {
        if (this.bolsa.length === 0) {
            this.bolsa = [...PIEZAS];

            for (let i = this.bolsa.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [this.bolsa[i], this.bolsa[j]] = [this.bolsa[j], this.bolsa[i]];
            }
        }

        return this.bolsa.pop();
    }

    reiniciar() {
        this.bolsa = [];
        this.siguiente = null;

        return this.nuevaPieza();
    }

    // Pone la pieza siguiente arriba del tablero
    // Devuelve false si no cabe (fin de la partida)
    nuevaPieza() {
        this.currentPieces = this.siguiente ?? this.sacarDeLaBolsa();
        this.siguiente = this.sacarDeLaBolsa();
        this.board.mostrarSiguiente(this.siguiente);

        const ancho = this.currentPieces.piece[0].length;
        this.positionPiece = { x: Math.floor((this.game.width - ancho) / 2), y: 0 };

        return !this.collision(this.positionPiece.x, this.positionPiece.y);
    }

    // Mueve la pieza si no hay colisión
    mover(dx, dy) {
        const x = this.positionPiece.x + dx;
        const y = this.positionPiece.y + dy;

        if (this.collision(x, y)) return false;

        this.positionPiece = { x, y };
        return true;
    }

    // Gira la pieza; si no cabe, prueba a desplazarla un poco
    rotar() {
        const girada = this.rotateMatrix(this.currentPieces.piece);
        const { x, y } = this.positionPiece;

        for (const [dx, dy] of AJUSTES_ROTACION) {
            if (!this.collision(x + dx, y + dy, girada)) {
                this.currentPieces = { ...this.currentPieces, piece: girada };
                this.positionPiece = { x: x + dx, y: y + dy };
                return;
            }
        }
    }

    rotateMatrix(matrix) {
        return matrix[0].map((_, i) => matrix.map(row => row[i]).reverse());
    }

    // Baja la pieza hasta el fondo y devuelve cuántas casillas ha bajado
    caidaRapida() {
        let casillas = 0;

        while (this.mover(0, 1)) {
            casillas++;
        }

        return casillas;
    }

    fijar() {
        const { x, y } = this.positionPiece;

        this.currentPieces.piece.forEach((row, yIndex) => {
            row.forEach((value, xIndex) => {
                if (value && y + yIndex >= 0) {
                    this.board.board[y + yIndex][x + xIndex] = this.currentPieces.color;
                }
            })
        });

        return this.board.limpiarFila();
    };

    // Dibuja la pieza actual en el tablero
    drawPiece() {
        const convert = this.board.cellSize;

        this.drawShadow();

        this.board.context.fillStyle = this.currentPieces.color;
        this.board.context.strokeStyle = 'rgba(0, 0, 0, .5)';

        this.currentPieces.piece.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value == 1) {
                    const posX = (this.positionPiece.x + x) * convert;
                    const posY = (this.positionPiece.y + y) * convert;

                    this.board.context.fillRect(posX, posY, convert, convert);
                    this.board.context.strokeRect(posX, posY, convert, convert);
                }
            })
        })
    }

    // Dibuja la sombra de la pieza
    drawShadow() {
        const cellSize = this.board.cellSize;
        const shadowX = this.positionPiece.x;
        let shadowY = this.positionPiece.y;

        // Busca la posición Y de la sombra
        while (!this.collision(shadowX, shadowY + 1)) {
            shadowY++;
        }

        this.board.context.fillStyle = 'rgba(255, 255, 255, .12)';

        this.currentPieces.piece.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value == 1) {
                    this.board.context.fillRect((shadowX + x) * cellSize, (shadowY + y) * cellSize, cellSize, cellSize);
                }
            })
        })
    }

    // Comprueba si la pieza choca con el tablero en esa posición
    // Se puede pasar otra forma (para probar una rotación)
    collision(x, y, piece = this.currentPieces.piece) {

        return piece.some((row, rowIndex) => {
            return row.some((value, colIndex) => {

                if (!value) return false;

                const boardX = x + colIndex;
                const boardY = y + rowIndex;

                // Fuera del tablero
                if (boardX < 0 || boardX >= this.game.width || boardY >= this.game.height) {
                    return true;
                }
                
                // Choca con una pieza que ya estáen el tablero
                return boardY >= 0 && Boolean(this.board.board[boardY][boardX]);
            })
        })
    }
}

export default Pieces;