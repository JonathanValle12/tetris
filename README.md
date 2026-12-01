# Tetris

Tetris clásico hecho con **JavaScript puro**, HTML y CSS. Sin librerías ni frameworks. Se juega en el navegador, con teclado o con botones en pantalla (móvil y tablet).

## Características

- Las 7 piezas clásicas, rotación, caída rápida y caída instantánea.
- Vista de la **siguiente pieza**.
- **Niveles**: cada 10 filas sube el nivel y las piezas caen más rápido.
- **Puntuación** por filas completadas (100, 300, 500 y 800 puntos, multiplicado por el nivel) y por bajar la pieza.
- **Récord** guardado en el navegador, con barra de progreso hacia él.
- **Menú de ajustes** en la pantalla de inicio, pausa y fin de partida:
  - Silenciar o activar el sonido.
  - Elegir el nivel de inicio: Normal (1), Rápido (4) o Experto (7). Cada nivel de inicio tiene su propio récord.
- Música de fondo y sonido al colocar una pieza.
- Diseño adaptable: en escritorio son tres columnas (controles, tablero e información) y en móvil todo cabe en una pantalla sin scroll.

## Controles

| Acción | Teclado | En pantalla |
| --- | --- | --- |
| Mover | ← → o A D | Botones ← → |
| Bajar | ↓ o S | Botón ↓ |
| Rotar | ↑ o W | Botón ↑ |
| Caída instantánea | Espacio | Botón Espacio |
| Pausar | P | Botón Pausar |
| Silenciar sonido | M | Línea Sonido |

## Cómo ejecutarlo

El proyecto usa módulos de JavaScript, así que **no funciona abriendo `index.html` con doble clic**. Necesita un servidor local:

```bash
# Con Node
npx serve

# o con Python
python3 -m http.server 8000
```

Después abre en el navegador la dirección que te indique el servidor (la verás en la terminal o se abrirá sola).

## Estructura

```
.
├── index.html
├── css/
│   └── style.css      Estilos y diseño adaptable
├── js/
│   ├── game.js        Lógica principal: bucle, niveles, puntos y ajustes
│   ├── board.js       Tablero, dibujo en canvas y visor de la siguiente pieza
│   ├── pieces.js      Piezas, movimiento, rotación y colisiones
│   ├── controls.js    Teclado y botones en pantalla
│   ├── modal.js       Menú de inicio, pausa y fin de partida
│   └── guardado.js    Datos guardados en localStorage
└── song/
    ├── song.mp3       Música de fondo
    └── colocar.mp3    Sonido al colocar una pieza
```

## Datos guardados

Todo se guarda en una única clave de `localStorage` llamada `tetris`:

```json
{
  "records": { "1": 0, "4": 0, "7": 0 },
  "sonido": true,
  "nivelInicio": 1
}
```

Para borrar los datos, ejecuta `localStorage.removeItem('tetris')` en la consola del navegador.

## Cómo funciona la velocidad

El nivel sube cada 10 filas: `nivel = nivelInicio + filas / 10`. El tiempo entre cada bajada de la pieza va disminuyendo con el nivel, con un mínimo para que siempre se pueda jugar. Los valores (`VELOCIDAD_INICIAL`, `FACTOR_POR_NIVEL`, `VELOCIDAD_MINIMA`) están al principio de `game.js`.
