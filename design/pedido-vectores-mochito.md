# Pedido de vectores para Mochito (para ChatGPT)

## Qué adjuntar en el chat

1. `design/mochito-rig/01_personaje_rig_editable.svg` (el Mochito armado por piezas)
2. `design/mochito-rig/07_guia_esqueleto_y_pivotes.svg` (dónde gira cada pieza)
3. Tus hojas de referencia: expresiones, rig con overol y gorra, y hoja de animación.

## Texto para pegar

Necesito vectores SVG de Mochito para animarlo en una app web. Usa como base exacta el archivo adjunto `01_personaje_rig_editable.svg` y las hojas de referencia adjuntas.

Reglas para TODOS los archivos:

- Formato: SVG plano, con `viewBox="0 0 254 364"`, igual que el archivo base, y fondo transparente.
- Mantén los mismos grupos con los mismos `id` del archivo base: `personaje`, `cola`, `pierna_lejana`, `pierna_cercana`, `brazo_lejano`, `torso`, `brazo_cercano`, `cabeza`, `oreja_lejana`, `cabeza_base`, `mechon`, `ojo_lejano`, `pupila_lejana`, `ojo_cercano`, `pupila_cercana`, `hocico`, `nariz`, `boca`, `oreja_cercana`, `cejas`.
- Mueve las piezas con `transform` (rotate/translate) sobre sus pivotes. No redibujes al personaje desde cero.
- Usa los mismos colores y el mismo grosor de línea que el archivo base.
- Prohibido incluir imágenes incrustadas (`<image>`, PNG o base64), texto, `<script>`, filtros, máscaras o enlaces externos.
- Los fotogramas de una misma secuencia comparten viewBox y tienen los mismos grupos en el mismo orden. Solo cambian los `transform` y, si hace falta, los trazados de `boca`, ojos o `cejas`.
- Entrega todo en un solo ZIP llamado `Mochito_Poses_Vectorial.zip`, con estas carpetas y nombres exactos.

### 01_bocas (solo el grupo `boca`, un SVG por boca, en la posición del archivo base)

`boca_sonrisa.svg`, `boca_abierta_feliz.svg`, `boca_lengua_afuera.svg`, `boca_o_sorpresa.svg`, `boca_triste.svg`, `boca_mueca.svg`, `boca_ladrido.svg`, `boca_bostezo.svg`, `boca_masticar_1.svg`, `boca_masticar_2.svg`

### 02_ojos (solo ojos, pupilas y `cejas`)

`ojos_felices_cerrados.svg` (forma ^ ^), `ojos_dormidos.svg`, `ojos_guino.svg`, `ojos_llorando.svg` (con lágrimas como trazado aparte, id `lagrimas`), `ojos_enojado.svg`, `ojos_soñoliento.svg`

### 03_poses (secuencias de 8 fotogramas, el último es la pose quieta final)

- `sentarse/frame_01.svg` … `frame_08.svg`: de parado a sentado.
- `levantarse/frame_01.svg` … `frame_08.svg`: de sentado a parado.
- `acostarse/frame_01.svg` … `frame_08.svg`: de parado a acostado de panza.
- `estirarse/frame_01.svg` … `frame_08.svg`: estirón con patas delanteras al frente y cola arriba, y vuelve.
- `sacudirse/frame_01.svg` … `frame_08.svg`: se sacude como al salir del agua (cabeza, orejas y cuerpo).
- `rascarse/frame_01.svg` … `frame_08.svg`: sentado, se rasca la oreja con la pata trasera.
- `bostezar/frame_01.svg` … `frame_08.svg`: abre la boca grande, cierra ojos y vuelve.
- `comer/frame_01.svg` … `frame_08.svg`: baja la cabeza a un plato y mastica. El plato va en un grupo aparte con id `plato`.

### 04_ropa (prendas como grupos separados que encajan sobre las piezas del archivo base)

- `overol.svg`, con grupos: `overol_torso`, `overol_pierna_cercana`, `overol_pierna_lejana`, `tirante_cercano`, `tirante_lejano`, `botones`. Cada grupo con la misma forma y posición que la pieza que cubre, para que se mueva con ella.
- `gorra.svg`, con grupo `gorra`, colocada sobre `cabeza` y con el pivote en el centro de la cabeza.
- Un SVG de cada pose del punto 03 con overol y gorra puestos: `ropa_sentado.svg`, `ropa_acostado.svg`, `ropa_parado.svg`, para comprobar que encajan.

### 05_LEEME.txt y manifest.json

- En `manifest.json`, para cada archivo: el nombre, qué grupos cambian y el pivote (x, y) de cada grupo que rota.
- En `LEEME.txt`, cualquier cosa que hayas tenido que inventar.

Antes del ZIP, muéstrame una hoja de vista previa (PNG) con todas las bocas, ojos y la última pose de cada secuencia, para revisarla.
