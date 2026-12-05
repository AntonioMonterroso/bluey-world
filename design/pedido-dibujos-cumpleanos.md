# Dibujos para animar el cumpleaños

Estos dibujos sirven para animar el cumpleaños de Mochito. Puedes vectorizar las piezas tú y después las animamos en la app.

## Cómo entregarlos (para que se puedan mover)

- **Formato:** un SVG por dibujo, con fondo transparente y en el mismo estilo de Mochito: contorno café `#80501F` y colores planos.
- **Piezas:** cada pieza que se mueve va en su propio grupo con nombre: `<g id="tapa">`, `<g id="liston">`, `<g id="llama">`… Así se puede girar, levantar o encender por separado.
- **Lienzo:** todos los dibujos de una misma familia (por ejemplo, todas las cajas) usan el mismo lienzo (`viewBox`), para que encajen al cambiar de uno a otro.
- **Punto de giro:** en las piezas que giran (tapa, llama, brazo del trofeo), avísame dónde está el punto de giro, como en tu guía de pivotes. Basta con ponerlo en el nombre: `tapa_pivote_40_20`.
- **Fotogramas:** si algo cambia de forma (la llama, el confeti, la piñata rompiéndose), van varios fotogramas con el mismo lienzo: `llama_01.svg`, `llama_02.svg`…

## 1. Pasteles (lo principal)

| Pieza | Grupos separados | Para animar |
|---|---|---|
| Pastel de 1, 2 y 3 pisos | `piso_1`, `piso_2`, `piso_3`, `betun_1..3`, `plato` | Que los pisos caigan uno sobre otro al armarlo |
| Sabores (relleno de cada piso) | `relleno_chocolate`, `relleno_vainilla`, `relleno_fresa` | Cambiar el sabor sin redibujar el pastel |
| Betún que escurre | `escurrido_blanco`, `_rosa`, `_azul`, `_amarillo` | Que escurra al ponerlo |
| Decoraciones | `chispas`, `fresas`, `estrellas`, `cereza`, `letrero` (el nombre se escribe aparte) | Que caigan rebotando |
| Vela | `vela`, `mecha` | — |
| Llama de la vela | `llama_01..06` (fotogramas) y `llama_apagada` + `humo_01..04` | Que se mueva viva y se apague al soplar |
| Rebanada | `rebanada`, `hueco_en_pastel` | Partir el pastel |
| Cupcake y galleta de hueso | Uno de cada uno | Regalos pequeños |

## 2. Cajas de regalo (7 distintas, una por día)

| Pieza | Grupos | Para animar |
|---|---|---|
| Caja cerrada | `caja`, `tapa`, `liston_vertical`, `liston_horizontal`, `mono` | Que se sacuda, se jale el listón y salte la tapa |
| Caja abierta | `caja_abierta` (vista por dentro), `tapa_suelta` | Que salga el regalo de adentro |
| 7 papeles | Rayas, lunares, estrellas, huellitas, cuadros, corazones y dorado (el día 10) | Una por día |
| Moño suelto | `mono_01..04` (fotogramas al desatarse) | Que se desate |

## 3. Fiesta

- **Globos:** 6 colores. Grupos `globo` e `hilo`; versión `globo_reventado_01..03`.
- **Confeti:** 8 piezas sueltas (tiras y círculos de colores) y `serpentina`.
- **Piñata:** entera y en 4 fotogramas rompiéndose. Por separado: `dulces` y `palo`.
- **Guirnalda «FELIZ CUMPLE»:** cada banderita en su propio grupo, para que se columpien.
- **Gorro de fiesta, banda de cumpleaños y corona:** dibujados para ponérselos a Mochito, con la misma vista que el 01 de tu rig.
- **Trofeo de cumpleaños:** para la casita. Grupos `copa` y `brillo`.
- **Cámara o marco de foto:** para la foto de recuerdo.

## 4. Mochito en la fiesta (con tu rig)

- **Mochito soplando:** cachetes inflados y boca en «o», en 3 fotogramas.
- **Mochito con el gorro puesto:** para comprobar que el gorro cuadra.
- **Mochito abriendo un regalo:** las patas sobre la caja.
- **Mochito saltando de alegría:** ya existe en tus ciclos; solo con el gorro puesto.

## Qué hago yo mientras tanto

Mientras llegan tus dibujos, la app usa los dibujos de Fluent Emoji (licencia MIT) que ya aprobaste. Cuando me mandes cada familia (pasteles, cajas, fiesta), cambio esos dibujos por los tuyos y los animo.
