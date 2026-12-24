# Percepta Explorations

Exploraciones visuales de la marca Percepta: herramientas web estáticas (HTML + JS, sin build) que convierten modelos
3D, fotos, videos y GIFs en "píxeles" (puntos) con la paleta de la marca. Este archivo junta las decisiones de diseño
tomadas hasta ahora: respetalas salvo que la persona pida otra cosa explícitamente.

## Cómo se trabaja

- **Rama:** todo el trabajo vive en `claude/vigilant-turing-t6sljd` (no en `main`). Partí de ahí; para juntar trabajo,
  pull requests hacia esa rama. Antes de empezar, `git fetch` y traé lo nuevo: varias personas trabajan en paralelo.
- **Idioma:** hablá con la persona en el idioma en que escribe (en general, español rioplatense). La **interfaz** de las
  herramientas va **en inglés** (se tradujo toda a pedido: Pixel, Halftone, la barra de arriba y lo compartido;
  Transiciones y Photo Preset, sin enlaces, quedaron en español). **Este archivo nombra los controles por su nombre en
  español de antes**: Fuente → Source, Partícula → Particle, Lupa → Loupe, Aumento → Magnification, Plana → Flat,
  Un color → One color, Monocromática → Monochrome, Paleta → Palette, Gradientes → Gradients, Por luz → By light,
  Morph desde / hasta → Morph from / to, Giro de la grilla → Grid rotation, Subdivisiones → Subdivisions, Escala → Scale,
  Profundidad → Depth, Cortar saltos → Cut jumps, Tamaño de la celda → Cell size, Desorden → Jitter, Suavizado →
  Smoothing, Grano → Grain, curvas Suave / Lineal / Entrada suave / Salida suave / Constante → Smooth / Linear / Ease in /
  Ease out / Constant, Previsualización → Preview, Guardar preset / animación → Save preset / animation, etc. Algunas
  teclas de los menús de keyframes siguen la palabra en español (F Forma, T Todas, A Aumento, E Espacio, U lupa).
  Los **comentarios del código**, en inglés, en prosa (explican el porqué).
- **Commits:** mensajes en español, que describan el cambio para quien usa la herramienta. Commit y push al terminar.
  **Siempre, después de cada pedido** (20/12, a pedido), salvo que la persona diga que no: commit y push a la rama en la que
  trabaja, así lo ve en su localhost. Su compu (Windows, `R:\Trabajo\basement\Percepta`) corre `npm run dev -- --pull`,
  que trae la rama sola cada 15 s (`git pull --ff-only`; con cambios locales en el medio no pisa nada y avisa). Desde la
  nube no se puede escribir en su compu.
- **Probar:** servir el repo y abrirlo en el navegador. `npm run dev` (scripts/dev.mjs, http://localhost:5173) o
  `python3 -m http.server`. Probá con Playwright (ya instalado en las sesiones en la nube) mirando capturas: los cambios
  son visuales y hay que verlos. Hay pruebas de regresión en `tests/*.html` (cada una expone `window.testResults`).
- **Antes de cambiar algo que la persona preguntó "¿por qué pasa X?"**, explicá primero; cambiá cuando lo pida.

## Estructura

- **Nombre:** la herramienta **Pixel** se llama **Particles** en la interfaz (16/12, a pedido: la pestaña de arriba y
  el título de la página); las carpetas (`pixel-model/`, `pixel-image/`) y este archivo siguen diciendo Pixel.
- `index.html` — **Pixel**: un contenedor con dos iframes, `pixel-model/` (lo que se ve) y `pixel-image/` (oculto).
  `window.PixelShell` los conecta.
- `pixel-model/index.html` — la herramienta en sí (casi todo está acá): cada fuente es un **modelo 3D** que gira
  (Imagen, Rascacielos, Building, **Bridge** (con un desplegable **Modelo**: **Bridge A**,
  `models/bridge.fbx`, el Manhattan Bridge low-poly; **B**, `bridge-b.glb`, el High Bridge de NYC; **C**, `bridge-c.glb`;
  **D**, `bridge-d.fbx`; cada uno de costado a 0° (A y C, girados un cuarto); los glTF van empaquetados en .glb, solo la
  geometría; `BRIDGES`, `S.bridge`, créditos y licencias en `models/CREDITS.md`: la C es CC-BY-NC-ND, sin uso comercial; **Array** (toggle, como el de Blender) y **Repeticiones** (1 a 4): copias del puente pegadas una tras otra a lo
  largo, desplazadas por su largo, para un puente más largo; otro modelo, así que se reencuadra; `bridgeTris`), Procedural Building, Manzanas, Formas, **Logo** (19/12: el logo de Percepta hecho de esferas, del SVG que mandó la persona, `models/logo.svg`: cada uno de sus 12 círculos, todos de radio 20 en una grilla de 48, es una esfera 3D en su lugar, todas en un mismo plano; los círculos van escritos en `LOGO_DOTS`, no se baja nada; al elegirlo se pone de frente, Turn y Tilt en 0; `logoMesh`), o un archivo .obj/.fbx/.glb/.gltf). Una
  **imagen** también es un modelo: un relieve levantado por su mapa de profundidad ("Imagen"). Videos y GIFs también. **Plana** (toggle en
  Fuente, apagado por defecto, `S.rlFlat`): la imagen **sin profundidad**: no corre la IA de profundidad (ni la descarga),
  no se descarta nada por "lejano", las filas van rectas y los puntos salen **más densos donde la imagen es más oscura**
  (probabilidad = oscuridad ^ Contraste, todos del mismo tamaño), con la luz de la imagen sola (sin la de la escena);
  el blanco queda vacío. Se ocultan Profundidad y Cortar saltos. Se hizo porque una imagen sin foto (un círculo blanco
  con su sombra) salía rara: la IA veía una esfera sobre un fondo lejano, cortaba la sombra como "fondo" y curvaba las
  líneas alrededor del círculo (`flat` en `reliefMesh`, `flatPic` en `linePick`, `relief({ flat })` en `pixel-image`).
- `pixel-image/index.html` — oculto: lee las fotos y calcula su profundidad (Depth Anything V2 en el navegador, WebGPU
  si hay; la profundidad se guarda en IndexedDB; la de la imagen por defecto viene en `default-depth.png`). **Solo eso**
  (`window.PixelImage`: `hasImage`, `relief`, `load`; ~115 líneas, sin `toolbar.js`): la herramienta de imagen vieja que
  vivía ahí (con las flores / bonsáis procedurales, `flora3d.js` y `tools.js`) se borró el 18/12, con lo que compartían
  las dos mitades (`PerceptaShared`, `PerceptaHandoff`).
- `prism/` — solo redirige a Pixel: **Prism ya no es una herramienta aparte**, es la **Partícula** de Pixel (ver Prism).
- `transiciones/` — **Transiciones**: subís una imagen y pasa de "puntos de color" a su imagen de bits y a la imagen
  original, o al revés (Dirección), para hacer transiciones. Primera: **Mapa de bits**. **Los puntos del comienzo son los
  de Pixel, exactamente**: `pixel-model/` corre en un iframe oculto con la misma imagen (su profundidad incluida) y el
  mismo fondo, y entrega sus píxeles (posición, tamaño, color; `pixelDots`). Tramos de la timeline: **Orden** (cada punto
  va a una celda de la grilla: bandas por altura, de izquierda a derecha; nada se cruza), **Cuadrado**, **Color** (desde
  donde pasaste el mouse, los cuadrados crecen a píxel y toman el color de la imagen; Frente suave) e **Imagen** (las
  celdas se van por opacidad mientras entra la imagen original, una al revés de la otra: nunca las dos enteras a la vez;
  fundido cruzado de dos cuadros enteros, cada uno con su fondo, `pictureOver`: si cada capa se desvanece sola, el fondo
  asoma a mitad de camino y la imagen se apaga y se enciende).
  **PNG sin fondo**: el color de cada celda es la imagen sobre el fondo (el borde va a #FAFAFA en claro, #111111 en
  oscuro: nunca blanco en oscuro), las celdas transparentes quedan de fondo, los puntos van solo a la forma, y **Comer
  bordes** (umbral sobre la transparencia, suavizada en dos celdas; 50 % la deja como viene) achica la silueta; la imagen
  original se recorta igual. Cada tramo es una barra para mover o estirar, con su curva (como en Pixel: un
  botón con el ícono en la barra abre el menú Suave, Lineal, Entrada suave, Salida suave, Constante). Por defecto: **3 s** y **resolución 30**. **Clic en un tramo
  lo elige** (clic en un espacio vacío de la timeline: ninguno; **Shift + clic** elige varios: se mueven juntos, y desde un borde todos se estiran o achican lo mismo; la
  curva y el aspecto van a todos los elegidos): en el panel, su aspecto (Brillo, Contraste, Saturación, Umbral) — cómo se ve la imagen al terminar ese tramo;
  el aspecto pasa de un tramo al siguiente con la curva de cada uno (`lookAt`); **Concéntrico** (segunda transición, 3 tramos):
  **Reunir** (todos los puntos de Pixel van al lugar del mouse, escalonados, achicándose hasta desaparecer al llegar), **Celdas** (un reveal: desde ese punto hacia
  afuera, las celdas aparecen en su lugar por opacidad, ya con el color de la imagen, en un anillo que crece; nada se
  mueve; Frente suave; los puntos reunidos se desvanecen) e **Imagen**. **Giro** (tercera transición, 3 tramos, `paintFlip`): la imagen gira como
  una carta **hacia el costado** (sobre su eje vertical), con perspectiva; de un lado los puntos de Pixel, del otro la
  grilla de celdas. **Giro** la lleva de plana a de canto (90°: los puntos, cada vez más angostos, quedan en una línea
  vertical), **Celdas** sigue el giro hasta 180° y desde esa línea se abre la otra cara, las celdas con el color de la
  imagen (al derecho al terminar); **Caos** (25 % por defecto, solo en Giro): cada punto y cada celda gira un poco
  adelantado o atrasado y se despega del plano (más a mitad del giro, nada al principio ni al final): la línea no es
  perfecta, quedan puntos sueltos y todo llega exacto a su lugar; los dos tramos suman un solo ángulo (si se superponen, el giro sigue parejo; por defecto, Entrada
  suave y Salida suave: un solo giro, más rápido de canto); después **Imagen**. Cada transición guarda sus tramos (`SETS`, `S.phAll`); **Ctrl / ⌘ Z** deshace y Ctrl Shift Z / Ctrl Y rehace. Exporta MP4 2K / Full HD. (No es la
  "Transition" descartada: esta la pidieron así.)
- `halftone/` — **Halftone**: una **imagen** (SVG, PNG o JPG: subir, arrastrar o pegar; **nunca texto**, se sacó a pedido)
  en trama de semitono, **vectorial** (cada punto es una figura). **Arranca con el texto "Out of the lab, into the Real
  World."** (`halftone/default.svg`, el SVG que mandó la persona, 16/12; se abre como cualquier SVG subido: letras oscuras
  sobre papel blanco, en claro). Antes arrancaba con la lupa (`default.png`, borrada el 18/12).
  **Info** (barra izquierda, abajo de la Lupa): el mismo popup que en Particles, con los controles de Halftone (imagen,
  rueda, lupa, timeline, panel).
  Una imagen **con transparencia** (SVG, PNG recortado) se ve por su forma: si lo que se ve es **claro** (un logo
  blanco), va sobre papel negro, con Invertir y en oscuro (#FAFAFA sobre #111111); si es **oscuro**, sobre papel blanco,
  sin Invertir y en claro: nunca queda vacía (antes, un SVG blanco sobre el papel blanco no daba ningún punto). Después
  se puede cambiar a mano (`lookOf`, `image.paper`).
  **La rueda subdivide**: hacia arriba (acercarse, como en Pixel), cada punto se parte en cuatro (sus cuartos de celda: la celda a la mitad), que
  salen de su lugar al de cada uno y toman su propio tamaño; hacia abajo, cada cuatro se juntan en uno. Sigue a la
  rueda (suavizado, lineal) y al soltarla se asienta en la mitad o el doble entero: Tamaño de la celda queda en ese valor (2 a
  120 px; el panel se actualiza). **Un nivel más allá de la celda más fina es la imagen original**, sin trama, **sin fundido**:
  cada punto crece hasta cubrir su celda y adentro muestra la imagen (los puntos son ventanas; su tinta pasa a los colores
  de la imagen en la primera mitad, el Desorden se va), así el papel entre ellos se cierra y queda la original exacta, sin
  salto al final (`origMix`, `subHT`, `subFine`, `picOnBg`; antes, un fundido de la imagen sobre los puntos: se sentía
  el salto); los datos dicen "original", la rueda hacia abajo vuelve a la trama. La pista Celda no lo guarda. **Cada giro avanza al menos un nivel** hacia su lado (redondear al más cercano hacía un "amague": un giro corto
  partía los puntos a medias y los volvía), y **al asentarse no se redibuja nada**: el grano y el desorden dependen solo
  del índice en la grilla (un cuarto de (i, j) es (2i + a, 2j + b)) y cada nivel lee su propio campo suavizado
  (`readField(cell)`), así los puntos del final son exactamente los de la celda nueva. Las celdas van centradas en (i + ½) de celda desde el medio, así los cuartos de una son las celdas de la
  grilla de la mitad; grano y desorden por índice de la grilla, siempre los mismos (`sub`, `screen`).
  **Un color**: #FAFAFA sobre #111111 o al revés (el toggle claro / oscuro); **CMYK**: cuatro tramas (cian, magenta,
  amarillo, negro, multiplicadas sobre #FAFAFA), cada una a su ángulo, con **Negro** (cuánto del gris va a la tinta
  negra). Parámetros: Tamaño de la celda, Ángulo, Forma (Círculo, Cuadrado, Rombo, Línea), Punto mínimo / máximo (el
  punto crece por área con el tono; **el papel queda limpio**: donde la imagen no tiene tono, blanco o transparente, no
  va ningún punto, ni el mínimo), Contraste, Brillo, Suavizado (el promedio de cada celda), Grano (cada punto un poco
  más grande o más chico), Desorden (un poco fuera de lugar), Semilla, Ancho del diseño, Invertir. **Exportar como en
  Pixel**: ×1 / ×2 / ×4, **PNG** (sin fondo), **JPG** (con fondo), **SVG** (vectorial, sin fondo); como toda descarga del
  repo, recortada a su contenido (`toolbar.js`).
  **Lupa** (barra izquierda, la misma de Pixel: mismo botón, vidrio, clic para apoyarla, arrastrar, cruz, Aumento ×6):
  cada punto de la trama, agrandado, es **la partícula de Particles** (16/12, a pedido: la trama radial de la C,
  `PrismSprite.radial`; carga `prism-sprite.js`) y **se abre como en Particles**: un disco plano hasta 8 px (en una lupa
  de 170 px), abierta del todo desde 48 px, pareja en escala entre los dos (`radUnit`, `RAD_FROM` / `RAD_TO`); con la
  rueda sobre la lupa (Aumento) se ve el morph. **Cada partícula se dibuja una vez como sprite** por tamaño (16 avos de octava: el morph sigue al tamaño, una sola clave) y color, y se estampa (`radSprite`; las de más de 768 px, como trazos); cada capa va a una hoja propia y entra de una vez (en CMYK solo se multiplican las tintas). Dibujadas como trazos en cada cuadro tardaban 0,2 a 2 s por cuadro y la lupa no andaba; ahora 46 ms a ×6 y ~6 ms a ×16–×48 (sin placa de video). `prism-sprite.js` se carga con `?v=` para que el navegador no use una copia vieja sin `PrismSprite.radial`. Antes era la trama fina de Halftone de su disco (`PrismSprite.halftone`, borrada del código el 18/12); apoyada sale en PNG, JPG y video, y en el SVG como una imagen adentro (`loupeExport`, `loupeOnto`).
  **Con el puntero sobre la lupa, la rueda hace zoom solo adentro de ella** (apoyada, afuera subdivide como siempre; tiene los mismos manejadores de tamaño que la de Pixel) (no subdivide el cuadro entero). Abajo de Aumento, **Tamaño**, como en Pixel (`LP.ps`: cada punto con su partícula, más grande desde su
  centro). **Espacio entre líneas se sacó de la lupa de Halftone a pedido** (16/12), con su pista de la timeline (`LP.ls`
  queda en 1); en Particles sigue. Abajo, el toggle **Lupa**
  (`LP.only`), **prendido por defecto** (16/12: cada vez que se pone la lupa arranca prendido): afuera de la lupa se ve la imagen original (sus colores, sin trama) y solo lo de adentro va en
  halftone; las exportaciones también (en el SVG, la imagen original adentro). El Aumento de Halftone baja hasta **×1,25**:
  el slider se detiene en ×1,25, ×1,5 y ×2 y de ahí sigue continuo hasta ×48 (`magOfSlider`); la rueda baja continua hasta ×1,25. Aumento sigue a la
  rueda (suavizado, por factores; hacia arriba acerca, como en Pixel, ×2 a **×48**, más que el ×16 de Pixel) y los puntos de adentro se
  subdividen a medida que crecen, de a poco (antes: la trama de cada punto con niveles a medias, en 32 avos; ahora la partícula, en 256 pasos del morph).
  **Timeline** (la de Pixel, para videos): pistas **Celda** (entre dos keys los puntos se subdividen o se juntan como
  con la rueda: tantas mitades enteras como la razón más cercana a una potencia de 2, y el resto de la razón lo hace la
  celda misma, así llega a la key siguiente sin nada a medias), **Ángulo** (y los cuatro de CMYK), **Puntos** (mínimo y
  máximo), **Tono** (Contraste, Brillo, Suavizado), **Textura** (Grano, Desorden) y **Color** (Un color / CMYK, claro /
  oscuro, Invertir: un aspecto se funde en el otro; entre claro y oscuro, los mismos puntos con la otra tinta) y **Lupa**
  (como en Pixel: I con la lupa seleccionada; snap al medio y Shift también). Curvas
  por tramo, I inserta, con el cabezal sobre una key cambiar un valor la reescribe, arrastrar / caja / Shift / Supr como
  en Pixel. Exporta **MP4** 2K / Full HD (`kfApplyT`, `paintFrame`). El campo suavizado se guarda por desenfoque, en
  octavos de octava (`readField`; antes, uno nuevo por cuadro: medio segundo cada uno). No es la "Separaciones" descartada (esa usaba las tintas de la marca):
  este CMYK lo pidieron así.
- **Bonsai** (la pestaña con Pixel Model del 11/11): **se borró a pedido** (16/12), con su carpeta `bonsai/`. Su historia y
  sus etapas viven en el repo aparte `tomasv912/bonsai-private`.
- `brandbook/` — **Brandbook** (17/12, en proceso): la web del brandbook. **Son las slides del Figma** (archivo
  `X2CidimNmWQuhwH4hAcxIq`, "Percepta – Brand (b.)", sección **Brandbook**, 6314:2254: una fila por capítulo, la
  primera slide de cada fila es su portada), exportadas a `brandbook/slides/*.webp` (1920 × 1080), una abajo de la
  otra en un scroll continuo. `CHAPTERS` en `index.html` lista cada capítulo con sus slides (archivo, nombre, nodo de
  Figma). Cuando la persona dice que revisemos una sección: volver a leer esa fila del Figma (`get_metadata` de la
  sección, `get_screenshot` de cada slide a 1920), reemplazar o sumar las slides y anotar el cambio en el Changelog.
  Índice a la izquierda **desplegable** (cada capítulo se abre a sus slides; el índice entero se esconde). La numeración
  va por orden (en Figma, desde Graphic System, todas las portadas dicen "05.").
  **Slides vivas** (18/12): Palette 3.1 Primary colors, 3.2 Color shades y Neutral tones son HTML, no imágenes (cuarto
  valor en `CHAPTERS`: `primary`, `shades`, `neutrals`; datos en `PRIMARY`, `SHADES`, `NEUTRALS`), dibujadas a 1920 × 1080
  y escaladas a la columna (`--k`). El toggle **Hex · RGB · CMYK · Pantone** es uno solo para toda la paleta (se recuerda):
  la píldora viaja estirada entre los dos botones y se asienta con un rebote; cada valor cambia **de una pieza** (18/12: letra por
  letra parecía que se recalculaba): el viejo sube y se desenfoca, el nuevo entra desde abajo, superpuestos, y el ancho
  pasa suave al nuevo; en una ola entre las celdas. **Los códigos (formato, valor, copiar) aparecen al pasar el mouse**
  por cada color (o con foco; en pantallas táctiles, siempre). **Tipografía del brandbook**: ABC Areal (Medium para
  destacados), ABC Areal Mono para cifras y **ABC Arizona Mix** (Trial, Light; `fonts/ABCArizonaMixTrial-Light.otf`) para los
  títulos: los capítulos, la marca del índice y el Changelog. Cada color tiene su botón de copiar (en
  el formato elegido; el ícono pasa a un tilde). Los nombres de la izquierda llevan a la slide hermana. En Figma las filas
  de Primary dicen #7783A6 (un placeholder): van los colores de marca. CMYK es la conversión directa del hex; Pantone no
  tiene referencias todavía (muestra —). El índice de Introduction / 02 es el nodo 6309:1215 (18/12: en Figma volvió el índice de antes, con su lista de capítulos). Solo depende de `../fonts/`. También
  vive como artifact de claude.ai (slug `63bd1bc7-cad8-4e91-892b-061e93e9e255`, con `fonts/` y `slides/` al lado): cada
  cambio se sube a los dos (con `texts.js`). Sin enlace en la barra de arriba.
  **Texto de verdad** (18/12, a pedido: "pasalas a html"): las slides no llevan el texto en la imagen. `texts.js`
  (`window.SLIDE_TEXT`, por archivo) tiene cada capa de texto del Figma (lugar, tamaño, fuente, interlineado, tracking,
  color, mayúsculas, alineación, auto-resize, recorte a la altura de mayúscula con `text-box`); `textLayer` en
  `index.html` lo pone encima, en un `.tl` de 1920 × 1080 escalado con `--k`. Los fondos (`slides/*.webp`) son la captura
  del Figma con el texto borrado (los píxeles entre el fondo y la tinta de cada texto: fondo plano → el color de
  alrededor; si no, inpaint). Fuentes: Arizona / Calvino → serif, *Mono* → Areal Mono, el resto (Geist, Arial,
  FK Grotesk…) → Areal; Medium / Bold → Medium. Quedan en la imagen los textos girados y los specimens de otras
  tipografías (Spectral, Arimo). Una caja que cambia de fuente se angosta o ensancha lo que difieren las letras (Geist es 3 %
  más ancha que Areal, Arial 1 % más angosta; medido con fontTools sobre sus textos: `WIDE`), así corta las líneas donde Figma. U+2028 (Shift+Enter de Figma) es un salto de línea. Para rehacer una slide: leer sus
  textos con `use_figma` (solo lectura) y su captura a 1920 **en el mismo momento** (si la persona está editando, no
  coinciden), borrar el texto y regenerar. 18/12, a la noche: todo al día con el Figma (68 slides: Graphic System nuevo,
  9 slides; Photography, Layouts e Iconography con sus slides; portada nueva de Logotype).
  **Entradas animadas** (21/12, a pedido): las slides de Introduction (del cover a The brand concept, `STAGGER`) entran con
  el stagger de las herramientas (cada texto sube 12 px mientras aparece, 1 s, hasta 40 ms entre uno y otro, de arriba
  abajo; el título del capítulo primero) cuando se ve el 30 % de la slide **y se queda ahí 150 ms** (21/12: "a veces no lo hace": el observer también avisaba de una
  slide apenas asomada, la de abajo del cover al cargar, y un salto del índice disparaba las que pasaban de largo; si la
  página va a más de media pantalla en esos 150 ms, espera; `seen`, `arm`) (`comeIn`, `rise`; WAAPI con un solo keyframe
  en offset 0, y la slide oculta hasta que la animación está lista: si no, un cuadro con todo visible). **Las grillas del
  cover y de Logomark grid (`logotype-02`) no están en la imagen** (`GRIDS`): cada una es dos capas, `slides/<id>-gv.webp`
  y `-gh.webp` (#111 con el alfa de cada píxel, sacado de la captura de Figma; lo tapado por letras, puntos o cruces,
  interpolado a lo largo de la línea), y cada línea es una franja de 7 px de su capa que entra con `clip-path`: las
  verticales de arriba abajo, las horizontales de izquierda a derecha, una tras otra, 2 s cada una (21/12, a pedido: "al menos 2 segundos"; antes 1,2 s) con curva Smooth. En el fondo,
  las líneas se borraron (en Logomark grid, todo el recuadro a #FAFAFA salvo los puntos). (21/12: en Figma la grilla, los puntos y las marcas de Logomark grid se corrieron 2 px a la derecha, la grilla
  arranca en 898; el fondo tiene el papel liso y los puntos redibujados (r 20,25, #CBCBCB): al sacar las líneas quedaban
  arcos alrededor de cada punto, visibles antes de que entrara la grilla.) **En Logomark grid las líneas tardan el doble** (4 s cada una;
  21/12, a pedido) y, ya puesta la grilla (~4,7 s), **entran las medidas** con el stagger de los textos: los dos corchetes
  (sacados del fondo, `MARKS`, PNG en la página) y "1x" / "0.25x", de arriba abajo (`measures`; también con Replay). Para rehacerlas: leer la captura
  de Figma a 1920 y las coordenadas de las líneas (`get_metadata`) y volver a sacar las capas.
  **Scroll infinito en claro** (21/12, a pedido): en modo claro las slides van una pegada a la otra, sin borde ni
  esquinas redondeadas, sin espacio entre ellas, sin el título de cada capítulo (Introduction…) ni la bajada de cada
  slide (00.01 Index…), sobre #FAFAFA, el papel de las slides: parece una sola página. En oscuro, por ahora, como antes.
  Los fondos ya no cargan al scrollear (`loading="lazy"` aparecían a medida que llegabas): se piden todos al abrir
  (3,5 MB), los primeros con prioridad.
  **Sidebar** (21/12, a pedido: "usá este sidebar", Figma 7144:929): 303 px, blanco con borde #EEEEEE; arriba el logo
  (el SVG de Figma, `currentColor`; 21/12: la brandmark chica, 83 × 21), "Brand Guidelines · By Basement Studio" y el botón de plegar (el ícono de Figma); cada
  capítulo es una fila de 24 px: miniatura de su portada (`slides/thumbs/<capítulo>.webp`, 48 px, la parte con más
  dibujo; en Figma son cuadrados negros), nombre (12 px, #9D9D9D; el actual #1D1D1D, en Medium) y la flecha de Figma, que gira al
  abrir sus slides. Photography dice "Photography" (`nav`). El toggle claro / oscuro quedó abajo, solo el ícono.
  **Logotype al día con Figma** (21/12): portada nueva, Brandmark, Clearspace y Correct use (el resto, retoques). Brandmark
  tenía en Figma un borde amarillo de 20 px (marca de revisión): se sacó del fondo. Logomark grid no cambió (sus capas de
  la grilla siguen). Los marcos "Logotype / 19" y "/ 20" (fuera de la fila) no entran.
  **Wordmark animada** (21/12, `logotype-03`, `WM`): en Figma la slide tiene "Percepta" (una serif común, en vectores)
  sobre la wordmark. Al verse la slide (30 %): (1) la serif entra letra por letra en **neutral 300, #B4B4B4** (sube 12 px,
  0,7 s, 90 ms entre una y otra); (2) aparece un **stroke de neutral 600, #6E6E6E** (0,5 s); (3) **se ajusta el
  espaciado**: cada letra, tal cual, se corre a donde va la de la wordmark (por el centro de su contorno), 1 s; (4) **después
  cambia la forma**, todas las letras a la vez: cada contorno pasa al de la wordmark (los dos vectores de Figma,
  remuestreados a 200 puntos el contorno y 100 cada hueco, misma dirección y mejor punto de inicio), 1,3 s; (5) **ahí pasa
  a negro** (relleno y stroke a #111111, 0,6 s). Todo con curva suave. La wordmark de atrás no se ve nunca: al terminar, el
  contorno exacto toma el lugar del dibujado. Vuelve a correr al volver a la slide o con el botón **Replay**; sin animación si el
  sistema pide menos movimiento. (Se probaron y se sacaron a pedido, 21/12: entrar en magenta #D322FF con la wordmark
  visible atrás; mostrar los nodos de los vectores, todos o solo los que se movían ("mejor que no se vean los puntos");
  espaciado y forma a la vez ("que se ajuste el espacio y luego la forma").)
  **Replay y Clearspace** (21/12, a pedido): Logomark grid, Wordmark y Clearspace tienen el botón **Replay** de Figma
  (HTML, no en la imagen: píldora #FAFAFA, borde #E3E3E3, sombra 0 2 16 6 %, "Replay" 15 px #9D9D9D y el ícono de Figma;
  `REPLAY` en `index.html`, con su lugar en la slide): vuelve a dibujar la grilla desde cero o a correr la wordmark
  (`fig.replay`; el clic en la slide ya no la repite). En Figma el botón está en Logomark (6309:1366), que no se anima, y
  no en Logomark grid: se puso en la grilla, la anterior a Wordmark. **Clearspace** (`logotype-05`): el marco que Figma le
  sumó al logo y sus divisiones (trazos de 1 px, #B4B4B4) se sacaron del fondo y entran como las grillas (en `GRIDS`, con
  `col`: líneas lisas, sin capa de imagen); las flechas de medida siguen en la imagen.
  **Paleta en una slide** (21/12, a pedido: "los 3 slides de paleta, unificalos. q cada uno tenga su dropdown"): Primary
  colors, Color shades y Neutral tones son una sola slide viva (`palette-01`, `palette`; nodo 7043:2662): a la izquierda,
  un desplegable por grupo (`PAL`, `PAL_TEXT`; se abre uno a la vez) que cambia el panel de la derecha. Se borró la
  slide Correct use de "Avoid placing the logo over visually busy images…" (`logotype-10`).
  **Copiar y descargar el logo** (21/12, a pedido): Logomark, Wordmark y Brandmark tienen los íconos de Figma bajo el
  logo (`GET`, 24 px, #9D9D9D): copiar pone el SVG en el portapapeles (texto: se pega como vectores en Figma o
  Illustrator), descargar baja `percepta-<logomark|wordmark|brandmark>.svg`; los SVG son el componente "Final Logo" de
  Figma exportado (`brandbook/logos/`, con su margen). Al usarlos, el ícono pasa a un tilde y dice Copied / Downloaded.
  **Layouts** (21/12): al día con Figma (y en Typography, 4.4 Type hierarchy, sin las fotos, y 4.6 Layout examples). En sus slides los textos de los mockups (afiches, pantallas) quedan en la imagen
  (borrarlos de una foto dejaba manchas); solo los rótulos de abajo (01 / GRID OVERLAY…) son HTML (`ART` en el build).
  **Opción B** (22/12, a pedido; solo en claro): un segundo armado para probar sin perder el de siempre. Dos píldoras
  **Option A / Option B** abajo del índice, al lado del claro / oscuro (la elegida, negra; se recuerda; `?layout=b` / `?layout=a`).
  96 px arriba de la fila de texto y abajo del cuadro (22/12, a pedido). Sigue a la sección
  "Otro layout" del Figma (7137:917): arriba, una fila con el título (Arizona 50 px, a la izquierda) y el texto (Areal 16 px,
  #9D9D9D, la mitad derecha, 912 px), alineados abajo; debajo, a 48 px, el arte a todo el ancho (1856 px) en un cuadro con
  borde de 1 px #E3E3E3 y esquinas de 8 px. Se arma solo desde cada slide (`optB`): el título y los párrafos de su columna
  izquierda (hasta el próximo subtítulo, así "Glyphs" queda en el arte) suben a la fila; el panel derecho (1226 × 880 en
  x 662; `PANEL` donde Figma tiene un panel con relleno, si no desde y 155) va centrado en el cuadro, con el color del panel
  leído de la imagen a los costados; cabecera, pie y columna izquierda se recortan. Las slides sin esa columna (portadas,
  arte a página entera, Introduction, la paleta viva, Photography 01) y `NOB` (Color combinations, cuyo arte pasa por
  abajo de la columna) quedan como están. Para afinar una slide como la plantilla (la paleta a todo el ancho, etc.), hace
  falta su plantilla en el Figma.
  **Logo en la Opción B** (22/12, a pedido; solo en la B: "ACORDATE: ESTO SOLO EN EL B"; Figma 7144:997, 7237:2885,
  7237:2972, 7237:3333): Logomark, Wordmark y Brandmark son una sola slide, **Logo Mark** (`logotype-01`; `logotype-03` y
  `-04` y sus enlaces del índice se esconden), con 4 píldoras: **Symbol** (el logomark; a la derecha su construcción: la
  grilla se dibuja con trazos, las verticales y después las horizontales, sobre los puntos en #CBCBCB), **Wordmark** (un
  solo panel a todo el ancho, el izquierdo se estira; la animación del wordmark, `wmSvg` / `wmMake`, compartida con su
  slide), **Brandmark** (la brandmark; a la derecha su grilla dibujándose, la brandmark en #9D9D9D) y **Dark Mode** (los
  dos paneles #111 con borde #404040: la brandmark y el logomark en #FAFAFA, a la altura de la brandmark). Las grillas
  están rehechas como líneas (`grid`, `G1`, `G2`: posiciones y degradé radial de Figma) para dibujarlas con
  `stroke-dashoffset`; se dibujan al elegir la pestaña, al llegar a la slide y con **Replay** (arriba a la derecha del
  panel de la construcción; en Wordmark, del único panel). Copiar / descargar abajo al medio de cada panel (48 px sobre el borde de abajo, como en Figma), de lo que
  muestra (en Dark Mode, cada panel lo suyo en blanco: `-white`). Los logos salen de `logos/` recortados a su dibujo
  (`put`, medidos en una caja oculta). Título fijo "Logo Mark"; el texto, el de cada marca, en un párrafo (Brandmark y
  Dark Mode, 944 px de ancho, como en Figma, para que no quede una palabra sola). En la Opción A, todo como antes.
  **Más Opción B** (22/12, a pedido): Logomark grid (`logotype-02`) se esconde (la tiene Logo Mark). **Typefaces** ×2 y
  **Type Hierarchy** (`typography-01` a `-03`; Figma 7140:413, 7137:853, 7137:878) se dibujan en HTML como en Figma (`TYB`;
  las dos Typefaces, en un marco con borde #E3E3E3, esquinas de 8, sombra suave y 48 px de padding, `.fr`; el de Areal mide 1817
  de ancho, como en Figma; Type Hierarchy sin cuadro, clase `bn`, `.bnew` de alto `--bh`). **La paleta** (`palette-01`; 7137:918, 7137:1012): pestañas Primary
  Colors / Shades / Neutral Tones, cada tabla a todo el ancho (Shades como Neutral Tones: los niveles a la izquierda, una
  columna por color), el toggle de formato flotando abajo al medio; los códigos aparecen al pasar el mouse, como en la A
  (`.pb`). El texto de la fila va **en un solo párrafo, alineado a la derecha** (varios se subían por arriba de la slide);
  un subtítulo es lo que mide al menos 0,9 del título (en las slides en Geist el texto es de 21 px: antes se cortaba ahí y
  quedaban sin descripción). Las slides con el título grande arriba (Imagery, Portrait Photography, Iconography) toman el
  armado con `TOPB` ([x, y, w, h] del arte). Los textos que suben a la fila no se dibujan en el arte (`bkh`). El color del
  cuadro se lee de la imagen solo donde `PANEL` tiene un relleno; si no, #FAFAFA. Quedan como antes: Introduction, The
  Concept, portadas y fotos a página entera.
  **Logomark Scale en la B** (22/12, a pedido; Figma 7248:1527): dibujada en HTML (`TYB['logotype-07']`, alto 1214): dos
  cuadros, claro (#F4F4F4, borde #E3E3E3) y oscuro (#111, borde #282828), cada uno con el logomark a 100, 40 y 18 pt (máscara de
  `logos/percepta-logomark.svg` recortada a su dibujo, `lmk`), su línea punteada y "Large / Height: 100pt"…
  **Clearspace en la B** (22/12, a pedido; Figma 7248:1488): dibujada en HTML (`TYB['logotype-05']`, SVG en coordenadas
  de la slide, `svg.cs`), dos paneles de 912: a la izquierda el clearspace del símbolo (grilla #CBCBCB de líneas de a
  pares, 8 px, cada 48; cruces en las esquinas de medio módulo, 40 px; línea punteada #1D1D1D 8/8 alrededor del logo; la
  banda de 68 px #E3E3E3) y a la derecha el de la brandmark (marco y líneas #B4B4B4, esquinas #CBCBCB al 50 %,
  corchetes "1X" sobre guías violetas punteadas, como la A). Se dibuja al llegar (30 %) y con el Replay de cada panel: la grilla, las cruces (3,1 s), la punteada
  (3,9 s, se traza con una máscara) y la banda (5,3 s); a la derecha, las líneas, las esquinas y las medidas.
  **Logomark grid y Clearspace de la A al día** (22/12): en Logomark grid la grilla se corrió (empieza en 1151 / 420: 12
  verticales y 18 horizontales) y las medidas son "1X" y "0.2X" con corchetes y guías violetas (`MARKS`, un PNG); en
  Clearspace, dos corchetes "1X" (en la imagen) en vez de las flechas X / 0.5X. Fondos y capas sacados de copias
  temporales de las slides en Figma con capas ocultas (sin textos, sin grilla; la grilla sola sobre blanco, tapada
  donde van los puntos), que después se borran.
  **Todo al día con Figma** (22/12, a pedido: "volvé a visitar la section… y actualizá"): todas las filas de la sección
  Brandbook releídas. Nuevas: Safespace (`logotype-24`, después de la grilla); Graphic System `-10` a `-18` (la segunda
  lupa con Halftone, The particle tool, Using the tool, Linework ×3, Dotfont ×2 y los afiches "Explo R5"); Iconography
  `-05` a `-08` (Material Symbols); Web Design (antes UI Design; `ui-design-01` a `-08`) y Visual System `-01` a `-06`.
  Se borraron Creating an illustration, Imagery (`graphic-system-08`, `-09`) y la Iconography vieja (`-01` a `-04`). En
  Figma, 4.2 a 4.7 ahora son comparaciones quietas (lejos / cerca, tres valores de Follow shape…): **quedaron las
  herramientas embebidas** (las pidió la persona), solo se actualizaron sus textos. Los fondos se sacan de copias
  temporales de cada slide con los textos ocultos (las que pasan a HTML), que después se borran; los textos dentro del
  arte (maquetas, afiches, la interfaz de la herramienta) quedan en la imagen. Las páginas web enteras (`ui-design-03`,
  `-08`) y los afiches (`graphic-system-18`) son imagen sola.
  **Paleta en la B** (22/12, a pedido; Figma 7348:14530 y 7348:14584): Color combinations (`palette-04`) y Particle color
  (`palette-06`, escondida en la B) son una slide, dibujada en HTML (`TYB['palette-04']`): a la izquierda las combinaciones
  (claro / oscuro); a la derecha la mano en partículas (`slides/palette-hand-light|dark.webp`, de Figma, con alfa) con la
  paleta arriba y el toggle **Light Mode / Dark Mode** (`.pm`, `.tg`, la píldora con `pillGo`; arranca en claro): todo el
  panel pasa a #111 y el amarillo se enciende. En la B se esconden también, a pedido: Type hierarchy in use
  (`typography-04`, "Shape the unseen"), Color modes (`palette-05`) y Safespace (`logotype-24`: lo cubre Clearspace, las dos cards).
  **Un solo marco en la B** (22/12, a pedido: "dejaste frames dentro de frames"): donde el arte de Figma viene en un panel
  con su propio borde (Look closer, The dot, Following the shape, la lupa de Halftone, The particle tool, Using the tool,
  Linework in use, Motion & interaction, Industries, The lens), la B recorta justo adentro de ese borde (`FRAME`: las
  líneas x0, y0, x1, y1; clase `bfr`); los sliders que pisan el borde de abajo no se cortan.
  **Sin Cover en el índice** (22/12, a pedido): las portadas no tienen fila en el índice (el nombre del capítulo lleva
  a ella); al verse una, se abre su capítulo sin marcar nada (`spy`).
  **Introduction en la B** (22/12, a pedido): el texto de cuerpo (22 px / 24,2 en Figma: About, Target audience, Brand
  personality, The brand concept) va a 16 px / 20,8 (`.b16`, solo bajo `.optb`); cada párrafo queda en su lugar de Figma.
  **Stagger del índice** (22/12): al abrirse un capítulo, sus slides entran una tras otra (suben 12 px y aparecen, 0,7 s,
  hasta 40 ms entre una y otra; `openCh`).
  **Layout nuevo del Figma** (23/12, a pedido: "llevá estos ajustes al artifact… no toques las animaciones ni lo interactivo"):
  en Figma el header es un componente (Header, 7373:33), la línea punteada (Divider) está en y 139, el título y el texto de la
  columna izquierda arrancan en y 156 y cada panel es el componente Panel (blanco, borde Neutral 200, radio 8) con su borde de
  arriba en y 156. En el sitio: fondos nuevos (copias temporales con los textos HTML en opacidad 0, borradas después) y
  `texts.js` releído. En Logotype 01–05 y Graphic System 02–07 el interior del panel es el del fondo anterior, corrido
  con el panel (19–20 px arriba; en Logotype el gris #F6 pasado a #FAFAFA): así no aparecen horneadas la grilla, la wordmark
  ni los íconos de copiar, que son HTML. Las coordenadas de las grillas (`GRIDS`), `MARKS`, `WM`, `REPLAY`, `GET` (858),
  `BOX` (y 157), `TURNS` y `MBOX` (adentro del borde, 748 de alto) se corrieron igual. `PANEL` quedó solo para Layouts;
  el resto está en `FRAME` (las líneas del borde), y la B recorta dos píxeles adentro (uno solo dejaba asomar el borde).
  **Cover nueva y Look closer** (23/12, a pedido; Figma 7381:3497, A y B): la grilla del cover son 3 verticales (492, 960,
  1429) y 3 horizontales (282, 539, 799) a la derecha de la tira de partículas (`GRIDS['intro-01']`). Abajo de la
  descripción, **"LOOK CLOSER."** (Areal Mono 12, #E3E3E3, casi oculto; al pasar el mouse, #111 al 60 %): al cliquearlo
  se abre **la lupa de Particles** sobre la cover (escala de 0 a 100 %, 0,6 s, `cubic-bezier(.65, 0, .35, 1)`): sigue al
  puntero (sin cursor), un clic la apoya (apoyada se arrastra; un clic sobre ella la levanta), la rueda sobre ella cambia
  el Aumento. Se va con Esc o al dejar la slide (menos del 60 % a la vista). Adentro, la cover
  leída **como la lupa de Halftone** (23/12, a pedido: "quiero q se vea así, con esta densidad", la de Halftone
  con celda 7 y Aumento ×1,25): trama a 45° de celdas de 3,7 px de la slide (tantos puntos por letra como la celda 7 de
  Halftone en su texto), cada punto con el área de Halftone (mín 6 %, máx 95 %, Contraste 1,15, la slide suavizada media
  celda, el papel limpio), en el color de su tinta y hecho de la partícula como en Halftone (disco plano hasta 8 px en la
  lupa de 170, abierta desde 48; `unit`, `sprite`); arranca en ×1,25 y la rueda llega a ×48 (antes: celdas de 16, ×3), con el vidrio de la lupa (`PrismSprite.lens`); lee `slides/intro-01-full.webp` (la captura
  de Figma con los textos). Código en `index.html` (`.lc`, `.lcv`).
  **Contenido a y 286** (23/12, a pedido: "q los textos q están ubicados en y:156 y los frames q estan ubicados ahi bajen a
  286"): en Figma, en todas las slides con Header (y las de Particle Tool), lo que arrancaba en y 156 (título, columna
  izquierda, paneles) arranca en 286; la punteada sigue en 139 y los paneles se acortaron (terminan donde terminaban:
  1036, 926…), con su contenido corrido o comprimido. En el sitio: fondos y `texts.js` nuevos; `FRAME` en y 286 (con los
  pies nuevos), `PANEL` de Layouts y el panel por defecto de la B en 286, Portrait photography deja `TOPB` (ahora tiene
  columna). En Logotype 01–05 el interior del panel es el del fondo anterior corrido como Figma (dy 65, 147 en la grilla,
  130 en Brandmark; Logomark además 60 a la derecha, centrado); `GRIDS`, `MARKS`, `WM`, `REPLAY`, `GET` (ahora con su y),
  las capas `logotype-02-gv/-gh`, `BOX` (638 de alto), `TURNS`, `TURN_UI`, `MBOX` / `MBAR_Y` y la paleta viva (`.lc`,
  `.pri`, `.shd`, `.neu`, más bajas y más apretadas) siguieron. El botón LOOK CLOSER (`.lc` del cover) quedó bajo `.lcw`:
  pisaba la columna de la paleta (le ponía Areal Mono y nowrap). **Las grillas de Layouts** son todas violeta (#7B52D4 al
  15 %, como en Figma): el sitio las tenía celeste grisáceo.
  **Slides acomodadas en Figma** (23/12, a pedido: "armalos en el brandbook como están en figma"): Introduction (el índice
  con los capítulos nuevos), 4.1 Particles y las que se corrigieron en Figma (2.1, 2.4, 2.6, 3.1, 3.4, 4.10, 4.14, 5.1, 5.2,
  6.2, 9.2): fondos y `texts.js` nuevos. 4.10 Grids bajó a y 286 (`FRAME`, la capa violeta `gfill` en y 434 y el botón
  Turn off Grids en 310); la paleta (3.1) son seis filas de 128,33 desde 286 y el selector de formato flota en y 895,
  encima, como en Figma. La 3.1 no se puede copiar en Figma (fuente ABC Areal Medium sin cargar): su fondo sigue.
  **9.1 y 9.8 en la plantilla** (23/12, a pedido: "acomodá el 9.1 y el 9.9"; el 9.9 era la "Slide 49", 9.8 en su
  header): en Figma, 9.1 pasó de página negra a la plantilla (papel claro, punteada, textos #111, el arte oscuro en un panel
  de 1226 × 715 en 662, 286, borde #CBCBCB, radio 8) y la 9.8 (7469:22559, "Homepage, dark") igual, con su texto nuevo
  (escrito por Claude, revisable). En el sitio, `ui-design-08` es ese nodo (antes 7176:15996, que ya no existe); los dos en `FRAME`.
  **4.6 sin mezcla, 4.9 fuera, 9.3 y 10.1** (23/12, a pedido: "dejá de mezclar los colores… usá 4 fotos diferentes"):
  Color modes ya no usa la herramienta: son cuatro imágenes (`slides/graphic-system-06-<ink|pal|mono|grad>.webp`, cada una
  dibujada por Particles bare en una carga limpia con un solo modo, sobre #FAFAFA) y el cambio es un barrido desde arriba
  con borde duro (0,9 s). Antes la imagen de cada modo era transparente y debajo asomaba One color, horneado en el fondo:
  los puntos negros se veían en Palette, Monochrome y Gradients. Se borró Using the tool (`graphic-system-12`, ya no está en
  Figma). 9.3 Mode switch (`ui-design-03`, antes "Homepage, light") pasó a la plantilla en Figma (el video en un panel de
  1226 × 690 en 662, 286) y en el sitio; 10.1 X profile, al día. En Figma, todos los frames de la sección Option B
  (7137:917) se escalaron a 1920 de ancho (`rescale`). **Videos**: en Figma, 9.1 (oculto), 9.3, 9.4, 9.5 y 9.7 tienen
  videos, pero el MCP de Figma no los deja bajar (solo la imagen fija): en el sitio son imagen hasta tener los MP4.
  **Videos, Environmental Branding y headers** (23/12, a pedido): los videos de Figma los pasó la persona por Drive
  (`brandbook/videos/`, recomprimidos a H.264 sin audio): `mode-switch` (9.3), `team` (9.4), `lens-title` (9.7, el
  recorte de Figma: el video más grande que su ventana, `crop`) y `homepage-dark` (9.8). `VIDS` en `index.html`: se
  reproducen solos, mudos y en loop, solo con la slide a la vista (se piden 1500 px antes). 9.5 Industries no tiene video
  todavía. Capítulo nuevo **Environmental Branding** (`environmental-00` a `-05`, Figma 7359:2570…2729; miniatura
  `slides/thumbs/environmental.webp`) entre Iconography y Web Design, y **7.2 Iconography in use** (`iconography-09`,
  7115:5608). **Headers**: el número de cada slide es el capítulo (su lugar en `CHAPTERS`, Introduction 0) y su orden
  entre las slides que no son portada; el capítulo, su título (se reescribieron en `texts.js` y en el `texts.json` del
  build). Cada portada lista sus slides (números y nombres de `CHAPTERS`; antes varias repetían la de Logotype). En Figma,
  Graphic System 4.10–4.14 pasaron a 4.9–4.13. Al clonar en Figma: una copia recién hecha no trae todavía el interior
  de sus instancias ni algunas imágenes; ocultar los textos en una segunda llamada y por posición, no por índice.
  **Logotype y Graphic System al día** (23/12, a pedido): 1.11 Logo on photography (`logotype-10`) volvió y se borró de
  nuevo a pedido (no va aunque esté en Figma); al final de
  Logotype, cuatro mockups de imagen sola (`logotype-25` a `-28`, Figma 7402:4627, 7118, 7400, 6884); Covers
  (`logotype-17`) pasó a Graphic System, después de los afiches, con Taxi, Book y LinkedIn (`graphic-system-19` a `-21`);
  Stationery (`-16`) y App icon, alone (`-18`) ya no están en la sección y se borraron. Headers y listas de portadas se
  rehacen con `renum.js` (del scratchpad; la regla está arriba, en Headers).
  **Option B oculta** (23/12, a pedido): las píldoras Option A / Option B no se ven (`.lay`, `display: none`) y el
  brandbook abre siempre en A (no lee lo guardado; `?layout=b` todavía muestra la B). El video de 9.8 es la versión
  corregida que la persona subió al Drive (16 s, 1226 × 716). El **Changelog** está oculto (`.log`, `display: none`;
  se sigue anotando).
  **Typography sin 2.4 y cierre** (23/12, a pedido): se borró Type hierarchy in use (`typography-04`): Typography es
  2.1–2.7, como en Figma (2.6 Fallback fonts in use y 2.7 Fallback typefaces, rehechas). Rehechas de Figma: 4.1
  Particles (título grande arriba, partículas arriba a la derecha), Particle color (`palette-06`; en el sitio 3.3) y 8.1,
  8.2, 8.5. Al final del todo, **Thank you!** (`closing-01`, Figma 7267:9449; en `particles`, sin header y fuera de la
  lista de la portada).
  **Section Slider** (23/12, a pedido; Figma 7464:19181, en Mission, Vision & Positioning): una píldora de vidrio fija
  abajo al medio de la columna de las slides (`.secs`; relleno #FAFAFA, desenfoque, sombra 12 px al 15 %, radio
  48; 23/12: el relleno al 50 %, al 5 % no se veía sobre las portadas negras), siempre a la vista, en A y en B: el capítulo que se ve ("0. Introduction", "1. Logotype"…) con su miniatura y las
  flechas de Figma al anterior / siguiente (scroll suave; mientras scrollea, las slides que pasa no le cambian el nombre:
  `secLock`). Al cambiar, el nombre nuevo entra del lado hacia donde va y el viejo sale por el otro (40 px, opacidad,
  desenfoque, 0,6 s, `cubic-bezier(.33, 0, .15, 1)`) y la píldora pasa suave al ancho nuevo (`secTo`). **La miniatura es
  la misma regla que la del índice** (`[data-th="<capítulo>"]`, un `<style>` con una regla por capítulo desde `CHAPTERS`):
  cambiar `slides/thumbs/<capítulo>.webp` cambia las dos.
  **Option B en Figma completa** (23/12, a pedido): en la sección Option B (7137:917) están todas las slides de la A que
  faltaban (45: Logotype 13–17, Graphic System 4.1 y 4.8–4.15 y los afiches, Photography por industria ×5, Iconography
  7.1–7.5, Environmental Branding 8.1–8.5 en una fila nueva, Web Design 9.1–9.8 y Visual System 10.1–10.6), clonando la
  plantilla de la B (Following the shape, 7248:1904: fila Text con título Arizona 62,7 y texto Areal 20,07 #9D9D9D a la
  derecha; Frame 2329 × 1130) con el arte de la A escalado ×1,255 (o lo que entre) y centrado, sin el borde de su panel.
  El plugin de Figma no puede cargar las ABC (ni editar textos con ellas): los títulos y textos se crean con
  `html_to_figma` (HTML con las fuentes embebidas: así quedan en Arizona / Areal) y se mueven a su lugar.
  **1.13 y Graphic System 4.13 en adelante** (24/12, a pedido): en 1.13 Tagline se sacó el "3X" suelto (un texto de Figma fuera de lugar); 4.13 Expressive use, los afiches, Covers, Taxi, Book y LinkedIn se volvieron a cargar de Figma (Covers, imagen sola).
  **4.14 Diagrams** (24/12, a pedido; Figma 7544:4524): nueva, `graphic-system-22`, después de Expressive use. Fondo = la
  captura de Figma con los textos de la columna, el header y el pie pintados del papel (#FAFAFA: no hizo falta copia
  temporal en Figma). 24/12, la persona la cambió en Figma: seis cuadros (fila oscura y fila clara) y los rótulos
  Research / Product / Value creation arriba, sobre el papel (#595959): son HTML; en Figma quedan unos rótulos blancos
  viejos casi invisibles sobre los cuadros claros, que siguen en la imagen. La portada de Graphic
  System lista lo de Figma (4.9 Grids, 4.12 A custom typeface, 4.14 Diagrams) más los afiches, Covers, Taxi, Book y
  LinkedIn (4.15–4.19, solo en el sitio); con 19 filas, la lista arranca en y 596,2 (termina en 1056, como en Figma).
  El artifact acepta `publish_files` y `edit_version` (no es de la persona, pero puede editarlo).
  **2.4 y 1.6 copiadas 1:1** (24/12, a pedido): 2.4 Type scale con las líneas punteadas de Figma (una entre fila y fila; el fondo es la captura con los textos borrados y las líneas repuestas: copiarla en Figma la desarma, sin las ABC el auto layout achica las filas); 1.6 Clearspace con el texto nuevo, una sola medida "1X" y los dos módulos grises (en la imagen), y las líneas animadas en su lugar nuevo (`GRIDS['logotype-05']`).
  **2.5 Layout examples** (24/12, a pedido: "textos superpuestos"): el arte (las tarjetas, sus logos y sus textos) es la captura de Figma tal cual; solo el header, la columna izquierda y el pie son HTML. Antes los textos de las tarjetas eran HTML sobre un fondo con restos viejos, sin el logo de la segunda.
  **Slides con la herramienta adentro** (18/12, a pedido: "que no sea mp4, que la tool esté embebida"): donde la slide de
  Figma tiene un video de la herramienta, va la herramienta misma: Particles en **modo bare** (`pixel-model/?bare`: solo
  el cuadro, sin barras ni panel, llenando la ventana; la dirección da fuente, proporción y vista: `preset`, `aspect`,
  `yaw`, `pitch`, `zoom`, `panX`, `panY`; `window.PixelBare.zoomTo(z, settle)` mueve el zoom como la rueda) en un iframe
  que se carga al acercarse la slide, bajo controles HTML. `TOOLS` en `index.html`; en el fondo exportado, el panel lleva
  el primer cuadro de la herramienta (`TOOL_BOX` del build), así no salta nada al aparecer. Primera: **4.1 Look closer**
  (`graphic-system-02`): el Rascacielos con el encuadre del Figma (yaw 45, pitch 15, zoom 3,9) y el slider **From afar /
  Up close** (el de Figma: píldora de vidrio, línea con degradé, perilla de 9 px): Up close acerca, parejo en escala, hasta
  que la partícula está entera (Morph to), con curva Suave (ease in-out, 0,7 a 2,6 s según el tramo); arrastrar la perilla
  la sigue, suavizado. **4.2 The dot** (20/12, `graphic-system-03`): sin iframe, dibujada en un canvas del brandbook, con la trama de la partícula (13 × 13 a 45°, los puntos más grandes en el medio). **From afar es un disco sólido de 152 px de radio** (el contorno de la partícula abierta) **y los puntos están siempre enteros** (20/12, a pedido: nada de máscara circular que los corte): cada uno arranca lo más grande que entra en el disco (cubriendo su celda, menos cerca del borde) y se achica a su tamaño, de afuera hacia adentro; el disco se achica justo delante de ellos, desde el borde. Nada se mueve ni salta (20/12: escalar `PrismSprite.radial` para mantener el contorno hacía "saltitos", los puntos se inflaban y desinflaban; `grid`, `drawDot`). **4.4 Following the shape** (`graphic-system-04`): el **Bridge A** (20/12: la persona pidió "el puente de San Francisco"; no hay ninguno, el A es el colgante más parecido; si manda un modelo, va ese), más cerca (zoom 3), en Particles bare (`bridge`, `lineFollow` en la dirección, `PixelBare.followTo`), Follow shape en tres stops 1 → 0,5 → 0 (al revés que el Figma, a pedido; **el slider salta a los stops también mientras se arrastra**). **4.5 Built environments** (`graphic-system-05`, `TURNS`): tres columnas, cada una un Particles bare: Rascacielos, Bridge B (no la C: es CC-BY-NC-ND) y Manzanas; **se giran arrastrando** (de costado gira, arriba / abajo inclina entre −5° y 45°; en táctil solo gira, para que la página siga scrolleando; `PixelBare.turnTo`, `view`). En el fondo, el marco blanco del arte de Figma pasó a #FAFAFA, como el cuadro de Particles. El brandbook carga `pixel-model/` con `&v=` (`TOOL_V`). **El fondo de la slide tiene el primer cuadro del puente** (Follow shape 1; no el slider viejo del Figma) y la herramienta **no se muestra hasta terminar de precargar** (antes se la veía pasar por los valores); el iframe se carga 3000 px antes de llegar. Cada valor tarda ~0,4 s en dibujarse, así que **se precarga**: al cargar se dibuja en 9 valores (los stops primero) y se guardan como imágenes; el slider funde las dos de al lado (`FOLLOW`, `pics`). Los sliders siguen el diseño nuevo del Figma (20/12): 483 × 71 en (1033, 890), sobre el borde de abajo del panel, línea entera con un tick al final, perilla de 12 px. **4.6 Color modes** (21/12, `graphic-system-06`, `MODES`): el logo de Percepta (`preset=logo`) en Particles bare; la barra
  de abajo (píldora como el toggle de la paleta, `pillGo`) cambia One color / Palette / Monochrome / Gradients
  (`PixelBare.colorTo`, parámetro `color=ink|pal|mono|grad`); los cuatro cuadros se precargan como imágenes y el cambio
  pasa en una ola de arriba abajo (1,1 s, borde suave del 25 %). **The magnifying glass** (`graphic-system-07`): dos
  iframes, Particles (Palette) y **Halftone bare** (`halftone/?bare&logo&aspect=&box=`: el logo en negro, vectorial, y la
  lupa con `LP.only`: halftone solo adentro; `window.HalftoneBare.loupeTo`); la lupa recorre los discos del logo sola
  (Catmull-Rom, uno cada 2,4 s) o sigue al puntero (`PixelBare.loupeTo`). Particles: Tamaño 1,5, Aumento ×10; Halftone:
  Tamaño 1, Aumento ×3,5 y **celda 36** (`&cell=`, `HT_CELL`; 21/12, a pedido: "la partícula más grande posible": 2 a 3
  partículas enteras y abiertas a lo ancho de la lupa, y se ve el borde de cada disco) (pidió "size a full": ×4 se veía como una mancha). Los fondos de 06 y 07 llevan el primer cuadro horneado.
  **Las herramientas del brandbook cargan de a una** (21/12: "no anda"; `queueLoad`, `pumpLoad`): comparten el hilo, y
  ocho Particles cargando juntas no respondían por uno o dos minutos en una compu lenta (medido con la CPU a 1/6: Color
  50 s, Follow 143 s). La cola elige la más cercana a la pantalla cuando el scroll de la página se detiene (300 ms; no el
  de otros elementos: el índice scrollea solo) y espera a que la anterior esté lista (o 20 s). Follow precarga solo los
  3 stops (antes 9). Color muestra One color apenas está y dibuja los demás después; un modo cliqueado antes de estar
  se dibuja en el momento. Desde que llegás: Color ~1 s, la lupa ~3 s. La herramienta de Color queda oculta (opacidad 0) bajo
  las imágenes: visible, su último modo (Gradients, azul) asomaba por el borde suave de cada punto y One color se veía sucio.
  **Arreglos de la A** (23/12, a pedido): en claro, la A vuelve a tener **cada slide en su marco** (borde, esquinas, 24 px
  entre una y otra, sobre el gris de la página); el scroll infinito sin marcos queda solo en la B. 1.1 Logomark: copiar /
  descargar centrados bajo el logo (`GET`, x 1238). **4.4 Following the shape** pasó a lo que tiene Figma ahora: tres
  columnas con las Manzanas (`preset=blocks`) en Particles, Follow shape 1, 0,5 y 0 (en `TURNS`, se giran arrastrando;
  el slider del puente y su precarga se borraron). En 4.4 y 4.5, las **píldoras** con el nombre de cada columna y las
  **divisiones punteadas** son HTML sobre las herramientas (`TURN_UI`, `.tpill`, `.tdash`): las del fondo quedaban
  tapadas. **4.6 Color modes**: `PixelBare.colorTo` dibuja en el momento (antes el brandbook copiaba el cuadro dos frames
  después, y si el iframe oculto tardaba copiaba el modo anterior: no cambiaba de color). **4.11 Grids**: "Turn off Grids"
  apaga y prende los rellenos violetas (una capa aparte, `slides/graphic-system-13-gv.webp`, `.gfill`; el texto pasa a
  "Turn on Grids"). **Fotografía por industria** (Figma 7362:16311…16562): Industries (`photography-03`) y **una sola slide por
  industria** (`photography-04`, "By industry"; a pedido: "son 4 categorías con el mismo componente, q no se repita"): las
  pestañas de abajo cambian Healthcare / Finance / Government / Supply Chain, cada una su fondo y sus textos de Figma
  (`photography-04` a `-07` en `slides/` y `texts.js`) en una capa que entra por opacidad (`.ind`); los nombres sobre las
  fotos de Industries llevan ahí con esa industria elegida.
  **Cover con botón y Particle Tool** (23/12, a pedido): en la cover, "LOOK CLOSER." es un botón de vidrio (112 × 37 en
  661, 888, como el marco de Figma 7411:6438: relleno #FAFAFA al 5 %, desenfoque, sombra 12 px al 15 %, texto #1D1D1D);
  la descripción subió 100 px (el ©2026 del fondo se corrió igual) e `intro-01-full.webp` (lo que lee la lupa) es la
  captura nueva. Capítulo nuevo **Particle Tool** (`particles-00` a `-11`, la fila suelta de Figma "Particles / How to
  use", 7411:6213…6297, y su portada 7411:6205): los once pasos, con la captura de la herramienta en el fondo. En Figma
  el índice de esa portada todavía dice el de Visual System (10.1 X profile…): se copió tal cual.
  **4.7 fuera y Office photography** (23/12, a pedido): se sacó The magnifying glass (`graphic-system-07`, ya borrada en
  Figma; la reemplaza The lens on type, `-10`). Nueva **Office photography** (`photography-02`, Figma 7400:3684), después de
  Portrait photography; en la B queda como en la A (`NOB`: su texto largo no entra en la fila).
  **Píldoras y stagger** (23/12, a pedido): toda píldora que marca una elección se mueve como la del toggle de formato
  de la paleta (3.1): estirada entre los dos botones y asentándose con un rebote (`slidePill`; la usan `pillGo`,
  `pillTo`, las pestañas de Logo Mark y de la paleta de la B, que antes iban con una transición de CSS). En By industry
  la barra de pestañas es HTML (`.mbar.ibar`; la del fondo se borró: `slides/photography-ind.webp` es la slide sin fotos
  ni barra) y cada industria son sus textos y sus fotos, cada foto un recorte de su slide de Figma (`PHOTOS`): la
  elegida entra con el stagger (`rise`), primero los textos y después las fotos de izquierda a derecha y de arriba
  abajo; también al llegar a la slide. **Stagger más suave** (23/12, a pedido: "más sutil, un poco más lenta, menos
  violenta"): 1,4 s, sube 8 px, 70 ms entre pieza y pieza, curva `cubic-bezier(.33, 0, .15, 1)` (`soft`). Antes de
  entrar, todo oculto (`.wait`: antes se veía entero un momento y desaparecía); se rearma al salir de la vista (menos del
  5 %; antes solo al irse del todo, y volviendo de la slide de al lado no corría: "se bugea y no vuelve a cargar"); las
  fotos de las otras industrias se piden al abrir. En la B se ven como en la A. Se borraron Color modes de la paleta (`palette-05`) y Lifestyle
  photography (`photography-02`): ya no están en Figma. En Figma hay una segunda Portrait photography (7400:3684), casi
  igual a la primera: no entró.
- **Vercel** (23/12): el repo está en Vercel como sitio estático (`vercel.json`: sin install ni build, se sirve la
  raíz tal cual; `/` redirige a `/brandbook/`, que carga `fonts/`, `pixel-model/` y `halftone/` de la raíz). Producción
  sale de `claude/amazing-gauss-q7ok57` (Settings → Git → Production Branch): cada push a esa rama actualiza el link.
- `toolbar.js` — compartido: **barra de arriba** (Percepta · Pixel · Halftone; sumar una herramienta: `EXPLORATIONS`;
  sin Home), paletas, toggle claro / oscuro, panel DialKit, presets compartidos entre mitades, etc. `photo-preset/`
  sigue, sin enlaces: se abre por su dirección.
- `stipple3d.js` (render 3D a puntos), `prism-sprite.js`, `video-source.js`, `gif-media.js`, `vendor/` (DialKit,
  mp4-muxer, omggif), `presets.json` + `scripts/dev.mjs` (presets compartidos).
- **Versión en los scripts compartidos** (19/12): cada página carga `toolbar.js`, `stipple3d.js`, `prism-sprite.js`,
  `video-source.js` y `gif-media.js` con `?v=AAAAMMDD` (y `index.html` sus dos iframes también; el de `pixel-model/` va en `?v=20261220`). **Al cambiar uno, subí la
  versión en todas las páginas.** Así una página guardada en el caché del navegador sigue pidiendo los scripts de su
  época y nunca se mezcla con los nuevos: tras la limpieza del 18/12, la página vieja de Particles con el `toolbar.js`
  nuevo rompía la timeline entera (no abría, los desplegables no andaban).

## Color (reglas firmes)

- **Blanco `#FAFAFA`, negro `#111111`** en todas las herramientas. Son solo para **fondo** (y la tinta de "Un color").
- **Paleta** (al azar, nunca negro ni blanco): violeta `#7B52D4`, lila `#B386FF`, celeste `#84BFFF`, amarillo
  `#F5B921`, verde `#6BCDAE`, lavanda `#E3DCFD`.
- **El amarillo no aparece en modo claro** (Paleta, Un color, las partículas). **Excepciones:**
  **Monocromática** y **Gradientes**, cuyos amarillos se ven también en claro.
- **Modos de color:** Un color (tinta solo Oscuro o Claro), Monocromática (paletas de 3 tonos por luz: Violeta, Azul,
  Amarillo, Verde), Paleta. El comportamiento es siempre "al azar". **Se borraron a pedido** (16/12): Original (los
  colores del archivo; un preset con Original abre Paleta) y los Complementarios de Monocromática (Turquesa, Lima, Rojo,
  Cobalto; borrados de `PERCEPTA_MONO_PALETTES`). También **Bloom** y Selective bloom (su código se borró el 18/12).
- **Gradientes** (modo de color): dos colores de la paleta, dominante y acento (~70 / 30), con nombre de sector:
  Healthcare (celeste + lavanda), Finance (verde + celeste), Supply Chain (amarillo + verde), Government (violeta +
  celeste), Energy (verde + amarillo), Manufacturing (celeste + violeta), Alternative (violeta + amarillo). Modo
  **Lineal** (dos manejadores: inicio y fin) o **Por luz** (tres tonos de cada color según la luz, mezclados al azar).
  Las opciones con amarillo (Supply Chain, Energy, Alternative) se usan igual en claro y en oscuro. En Por luz, el lavanda usa los tonos del archivo de marca: `#9B7FEE`, `#8F87D8`,
  `#DCDFFD`; el resto, los shades OKLCH.
- Los **shades** de la marca siguen un criterio OKLCH común: mismo tono; 3 más oscuros hacia L 0,30 y 3 más claros
  hacia L 0,95 (`PrismSprite.shade` lo implementa).
- Todo desplegable de color muestra la **miniatura** del color (lo hace `toolbar.js` sola, si las opciones tienen colores).
- **Modo claro / oscuro:** toggle abajo a la derecha del viewport, con transición animada (el amarillo "se enciende").

## Panel e interfaz

- **Interfaz en grises** (a pedido, sin el beige de antes): página `#f4f4f4`, escenario `#e9e9e9`, superficie
  `#fafafa`, relleno `#efefef`, líneas `#dcdcdc`, texto `#111111` / `#5c5c5c` / `#8c8c8c`; en oscuro `#161616`,
  `#111111`, `#1d1d1d`, `#282828`, `#333333`, texto `#eeeeee` / `#ababab` / `#7a7a7a`. Nada de tonos cálidos.
- **Tipografía:** **ABC Areal** (Regular y Medium; los pesos de más de 450 usan Medium, nunca una negrita inventada)
  para la interfaz y **ABC Areal Mono** (Regular, Medium, Bold) para números y valores, en `fonts/`. Las declara
  `toolbar.js` para todas las páginas y el panel DialKit (que traía su fuente del sistema y Geist Mono).

- El panel derecho es **DialKit** (`vendor/dialkit`): `toolbar.js` refleja los controles nativos del `<aside>` como
  diales. Para sumar un parámetro: agregá el control nativo (slider en `SLIDERS`, `.seg`, `<select>`, botón) y aparece.
  Rótulos largos: acortalos en el mapa `SHORT` de `toolbar.js`. Solo el dial que se mueve llega a la herramienta.
- Lo que se saca de la interfaz pero el código sigue leyendo va envuelto en `.gone` (queda en su valor fijo). Lo que ya
  no lee nadie se borra del código (18/12, a pedido: "limpiá lo que no se usa"; queda en el historial de git).
- **Escala** (slider) hasta ×12.
- **Valores por defecto** (16/12, a pedido): **Follow shape 0,75** y **Contrast 0,50** (antes 1 y 1), en todas las fuentes.
- **Nombres** (16/12): la sección **Pixels** se llama **Particles**, y Pixel size / Pixel spacing son **Particle size** /
  **Particle spacing** (también la pista de la timeline). **Line spacing** arranca en 4 (antes 3).
- **Panel derecho sin título**: no se ve el "Pixel" / "Halftone" grande de DialKit ni las líneas de arriba; arranca con
  la primera sección (`toolbar.js`, en las dos herramientas).
- **Info** (barra izquierda, abajo de la Lupa, separada por una línea): abre un popup con los controles básicos (cuadro,
  herramientas de la izquierda, timeline, panel). Entra con el stagger de la página (la tarjeta y después sus filas)
  sobre el fondo al 20 % de #111111 con un desenfoque de 20 px, que se van por opacidad al cerrar (Esc, la cruz o un
  clic afuera). Pixel corre en un iframe: un velo gemelo en la página de afuera tapa la barra de arriba. El popup es
  compartido: `PerceptaInfo(botón, html)` en `toolbar.js` (estilos, velo, stagger, cierre); cada herramienta pone sus filas.
- **Mover el modelo en el cuadro** (Shift + arrastrar, o la pista Posición) **no lo corta**: lo que se dibuja es el cuadro
  donde está el modelo (`viewBoxNow` incluye `panX` / `panY`; Estable captura sus vistas ahí, `stb.pan`). Mientras se
  arrastra, son los mismos puntos corridos; al soltar se dibuja de nuevo (`panSet` en la clave). Antes se dibujaba el
  cuadro alrededor del centro del modelo y el desplazamiento solo corría los puntos: lo que quedaba afuera no aparecía
  (un corte recto).
- **La cámara es independiente:** cambiar un parámetro nunca reencuadra ni hace zoom out; solo otro modelo se reencuadra.
- **Pasado ×2,5 la foto del zoom se escala por la lupa** (18/12): antes solo seguía la parte del zoom de hasta ×2,5, así
  que entre ×2,5 y donde aparecen las partículas el cuadro quedaba quieto hasta soltar la rueda (`drawnL`, `zSnap.l`). Pasado ×2,5 la foto se usa **solo acercándose** (hasta 1,15 veces; 20/12): alejándose, achicada aunque fuera un poco dejaba franjas de fondo en los bordes (los "dos bloques blancos" de Look closer) hasta soltar; ahí los puntos cubren el cuadro entero, así que se dibujan de verdad.
- **Zoom con la rueda sin flicker:** mientras gira, los puntos que hay se escalan como una imagen (no se vuelven a
  sortear en cada paso); al detenerse (200 ms) entra el set nuevo con un fundido punto por punto (`zoomFrom`, `dissolving`).
  **Mientras gira, se escala una foto del cuadro** (`zSnap`: una copia del lienzo, no cada punto dibujado de nuevo):
  alejándose con todos los puntos en pantalla eran 40–65 ms por muesca y el recálculo saltaba en medio del gesto; ahora
  ~1 ms y un solo recálculo al soltar. Acercándose, la foto sirve hasta ×1,15 su tamaño; más allá los puntos se dibujan
  de verdad (nítidos) y ese cuadro es la foto siguiente, copiada en la muesca siguiente. No se usa con las partículas en
  pantalla (su morph sigue al zoom paso a paso), con una animación, la lupa, un video o filmando (`zoomSnapOk`).
  **Margen (overscan, 20/12):** alejándose rápido, la foto achicada dejaba bloques del fondo arriba y abajo (lo que
  estaba fuera del cuadro nunca se había dibujado). Ahora, en pantalla, los puntos se calculan también en un margen
  del **25 % por lado** (`OVERSCAN`, `viewBoxWide`; el render más grande en la misma proporción, mismo detalle; las
  columnas de las líneas, ancladas al borde del cuadro) y la foto del zoom es ese cuadro más grande (`zWide`, dibujada
  en un momento libre, 400 ms después del último dibujo; dibujarla al empezar la rueda trababa la imagen). Cubre
  alejarse hasta ~×0,67 de un tirón; más que eso, todavía asoma el borde. Costo: cada recálculo en pantalla tarda
  ~1,6–1,7× (en parte compensado sacando `Stipple3D.edges` y el área cubierta, que nadie usaba). **Solo en pantalla**
  (`over`, lo pone `sync`): exportar, la timeline reproduciendo y las keys de Forma calculan el cuadro solo, como antes.
  La línea de datos cuenta solo los puntos dentro del cuadro; PNG / JPG / SVG y Transiciones toman solo los que tocan
  el cuadro (`ptsIn`). Lo que se ve en reposo queda igual (el margen es un número entero de píxeles del render y las
  posiciones se cuentan desde la esquina del cuadro: solo algún punto corrido una fracción de píxel); los videos salen
  idénticos. Mientras se arrastra para girar (dibujos rápidos) no hay margen; al soltar, sí. Si no alcanza, la idea siguiente: que los puntos nuevos
  aparezcan escalonados del medio hacia afuera.
- **Imagen:** se carga de frente (0°), no rota salvo con la herramienta **Rotación** (barra izquierda); Relieve y Cortar
  saltos en 0 por defecto; las líneas siguen la profundidad de la foto aunque Relieve sea 0.
- Barra izquierda (tipo Adobe): **Profundidad** (Lejos / Cerca achica o agranda los puntos), Rotación (solo Imagen) y
  **Lupa**: la de Figma (6235:9559): 170 px de vidrio, Glass (refracción 1, profundidad 18, dispersión 1, luz 10 % a
  0°), sombra de 10 px al 10 % negro (X 0, Y 0, sin spread; en las exportaciones la tira un disco aparte, `PrismSprite.loupeShadow`: la del vidrio, dibujado desde el lienzo WebGL, no salía en el video) y, **solo en oscuro**, una sombra interior blanca sutil (25 %, X 0,
  Y 1, desenfoque 2,8, spread 1; `PrismSprite.loupeInner`, también en las exportaciones y en la lupa de Halftone). **La refracción se midió sobre el render de Figma** (la lupa sobre un degradé y
  sobre una grilla, a 4×): el centro no se mueve; en la franja de 18 px del borde muestra lo de más adentro, hasta 18 px
  a dos tercios de la franja, y casi nada en el borde (las líneas hacen rulos ahí); `FS_LOUPE` en `prism-sprite.js`, no
  el vidrio de los Orbs. Prendida, sigue al mouse; **un clic la apoya** (sin girar ni nada más) y apoyada se **arrastra**
  para moverla. Apoyada muestra una **cruz** (arriba a la derecha: sale de la lupa) y abajo el slider **Aumento** (×2 a
  ×16, ×6 por defecto). **Manejadores** en el borde (derecha, abajo, izquierda, arriba): arrastrados, el borde va al puntero (40 a 400 px
  en pantalla; `LP.r`, así sale en las exportaciones). **La rueda con el puntero sobre la lupa** cambia Aumento (suavizado,
  por factores; hacia arriba acerca, como el zoom de Pixel); afuera, la rueda hace zoom en la imagen como siempre. Abajo de Aumento, **Tamaño** (×1 a ×4, `LP.ps`): cada partícula de adentro
  se agranda en su propia escala, desde su centro (no es zoom: quedan más juntas); solo en la lupa y sus exportaciones. Y **Espacio entre
  líneas** (25 % a 200 %, `LP.ls`): las líneas de partículas se juntan o se separan desde el medio de la lupa (las
  partículas no cambian de tamaño ni de lugar a lo largo de su línea). Los tres sliders, en una grilla alineada.
  **Seleccionada** (al apoyarla o al apretarla; un clic en otro lugar del cuadro la deselecciona; la timeline y el panel
  no) muestra sus manejadores. **Al arrastrarla, su centro se pega a las líneas del medio del cuadro** (horizontal y
  vertical, a menos de 8 px, con una guía violeta), y **con Shift se mueve en un solo eje** (el que más se movió desde
  que la apretaste). **I con la lupa seleccionada** abre el menú **Keyframes de la lupa**: cada propiedad en su pista,
  por separado (**Lupa posición**, **aumento**, **tamaño**, **espacio**, **escala** —el tamaño de la lupa—; `LOUPE_TR`)
  o **Todas las de la lupa** (T); en el menú general de I, "Lupa (todas sus propiedades)" con la U. Aumento y escala van
  parejos en escala, el resto en línea recta; con el cabezal sobre una key, mover o cambiar la lupa la reescribe, y el
  video la sigue. Todo igual en la lupa de Halftone. **La lupa está atada a la Partícula**: adentro, cada píxel es la
  partícula elegida en su unidad más chica, subdividida del todo (`g = 0`, sea cual sea el zoom; `loupeIn` en `draw`): ahora,
  la trama radial de la C. (Antes era siempre la trama de
  Halftone, `PrismSprite.halftone`, con celdas de ~3 px; borrada del código el 18/12.) Apoyada, es parte de la
  imagen: vive en unidades del cuadro (`LP.at`, `LP.r`) y **sale en las exportaciones** (PNG, video; `drawX`, el recorte
  la incluye, `loupeBox`), sin la cruz ni el slider. No entra en presets. `loupePaint` en `pixel-model`.
- **Entrada escalonada** (`toolbar.js`, en Pixel y Halftone): al abrir la página, sus elementos entran uno tras otro
  (la barra de arriba, la barra izquierda, el viewport, las filas del panel, las barras de abajo), cada uno subiendo
  12 px mientras pasa de 0 a 100 % de opacidad en 1 s; entre uno y otro, 40 ms como mucho (el último empieza antes de
  0,9 s). Solo lo que está en pantalla; mueve `translate` (no pisa el `transform` propio); sin animación si el sistema
  pide menos movimiento.
- **La barra de animación está escondida** (16/12, a pedido): Stable siempre prendido; Hover, Reveal, Interactive y
  Turntable siguen en el código para recuperarlos (el `.tt` lleva `hidden` y `ANIM_HIDDEN = true` en `pixel-model`;
  `lockRemoved()` deja `S.anim = 'stable'` y `S.turn` apagado aunque un preset traiga otra cosa). Lo de abajo describe
  la barra para cuando vuelva.
- Barra de animación centrada sobre el viewport, abajo: **Stable** prendido por defecto, Hover, Reveal, Interactive y sus
  parámetros. **Lo que repetía la timeline se sacó de la barra** (cuadros por segundo, formato, Export video, Loop
  duration): **elegir Hover, Reveal o Interactive abre la timeline**, y su **Export**, sin keyframes, exporta esa
  animación (con el formato, los cuadros y el tamaño de la timeline; `kfAnim`). El largo del loop es la **Duration** de la
  timeline (`S.ttDur = KF.dur`). Con la timeline abierta no se muestra el reproductor del loop sobre el cuadro (`.ptl`).
  Las curvas de Reveal e Interactive son siempre **Smooth** (sin selector). La barra deja libres los costados (las
  herramientas y el toggle claro / oscuro): si no entra, pasa a una segunda fila. Formato por defecto 16:9.
- **La timeline entra animada** al abrirse (Pixel y Halftone): el panel y después sus controles y pistas, uno tras otro,
  con el mismo efecto de la entrada de la página (`PerceptaStagger` en `toolbar.js`).
- En Halftone no se muestra la línea de datos sobre el cuadro (cantidad de puntos, celda, tamaño).
- Se sacaron a pedido: Caos, Pasaje, Convertir en imagen, Fondo de paleta, Comportamiento del color, "Solo la paleta".
  El código de Caos, Pasaje, la grilla (Engrillar), el Contorno, el Recorte y su barra se borró el 18/12: las partículas
  siempre siguen las líneas (`lockRemoved()` deja `S.lines` prendido).

## Timeline

- Pistas: Rotación, Posición, Zoom, Forma (morph entre modelos), Profundidad, Tamaño del píxel y Color, y **Luz** (17/12: Direction, Height, Ambient y Shadows en una pista; la L en el menú de I; entra en "Todas" y en Guardar animación; la dirección va en línea recta entre sus keys, también por el lado largo: **0° → 360° es una vuelta entera** de la luz alrededor del modelo (antes, por el lado corto, esas dos keys eran la misma y la luz no se movía); `kfLightState`. **La luz pasa por detrás del modelo** (17/12): antes la parte de profundidad de su dirección iba con `Math.abs`, así que 0°–180° repetía en espejo 180°–360° y nunca quedaba a contraluz; de 180° a 360° quedó igual. En la **Imagen** la luz casi no cambia nada: el tono es 80 % la foto y 20 % la luz, y con Relieve 0 el relieve es plano (se probó sombrearla con su mapa de profundidad: no se notaba). En Paleta (al azar) **el color de cada punto sale de su lugar en la línea** (`placePick`, un hash a 1/64 px con la Semilla), no de su turno en la lista: la luz cambia qué puntos se eligen, y con el orden de la lista la mitad de los puntos cambiaba de color en cada cuadro, un parpadeo; ahora 0. En Monocromática y Por luz sí cambian, a propósito: su color es la luz.) (una pista
  Reveal para el morph de las partículas se probó y se sacó a pedido: "está bien raro"). Curvas por tramo: Suave, Lineal, Entrada, Salida, Constante. **Curva propia** (17/12, como el editor de Figma): en el menú Curve, al lado de la elegida (no en Constante), un botón de ajustes abre en el mismo menú un cuadro con la curva y sus dos manejadores (violeta, en brazos desde las esquinas; dentro del cuadro: ningún valor pasa de sus keys); arrastrarlos le da al tramo su curva (`ease: 'custom'`, `bez`), en vivo, con `cubic-bezier(…)` abajo y ‹ para volver. Arranca de la curva elegida: todas son Bézier cúbicas con los manejadores a un tercio (Suave es 3u² − 2u³ exacta, Entrada u³, Salida 1 − (1 − u)³). Queda como "Custom" en el menú; elegir otra la borra. Se copia, se pega y entra en Guardar animación. Compartido en `toolbar.js` (`PerceptaEase`), igual en Pixel y Halftone. Y **Lupa** (la lupa apoyada; ver Lupa).
- **Morph** (Forma): los píxeles se reutilizan (pares por transporte óptimo); Giro (180° por defecto, sigue la curva
  del tramo y nada más), Dispersión y Ruido. Para mantener una forma quieta: dos keyframes iguales con curva Constante.
- Se pega a los keyframes puestos; con Shift, a las marcas de la regla. Selección por caja para mover o borrar varios.
  **Ctrl / ⌘ C** copia los keyframes elegidos y **Ctrl / ⌘ V** los pega en el cabezal (cada uno en su pista, a las mismas
  distancias; reemplaza uno que ya esté en ese tiempo; quedan elegidos los pegados), en Pixel y en Halftone (`kfClip`).
  Columna de nombres de 112 px, sin cortar en dos líneas; la barra de animación nunca baja de la timeline (`placeBar`).
- Videos 2K / Full HD (**sin 4K**, se sacó a pedido), MP4 / GIF / PNG; la exportación sigue la timeline. Cada cuadro
  se calcula una sola vez (el recorte de las animaciones en loop sale de los píxeles en reposo más su margen, no de un
  recorrido previo de todos los cuadros); las animaciones en loop salen en 2K.
- **Velocidad de exportación** (sin cambiar lo que se ve: los puntos salen idénticos): el render del modelo
  (`stipple3d.js`: raster sin arrays por píxel, pesos baricéntricos paso a paso, `edges` con las normales medidas una
  vez) y `linePick` en arrays planos; el morph ordena con `argsortF64` (radix, mismo orden que el comparador) en vez de
  `sort` con comparador. Con la timeline en Estable, si la escala cambia al cuadro siguiente (Zoom, Tamaño del píxel,
  Relieve), la captura vive un solo cuadro (`stbBrief`): sin las vistas laterales (4 renders con sombra por cuadro, que
  aportan 0–2 % de la tinta en las siluetas). Un video de 2 s con zoom: de 47 s a 13 s; con morph y zoom, de 45 s a 22 s.
  **Probado y sacado (17/12):** los puntos en la placa de video (WebGL 2, `GLD`) y los cuadros con captura propia en
  otros núcleos (workers, `PAR`): salían idénticos y en la nube bajaban de ~8 s a ~5–6 s, pero en la compu de la persona
  el export quedó **más lento**; se apagaron y el 18/12 su código se borró (está en el historial de git). El cuello es
  calcular y dibujar cada cuadro; codificar (H.264 por WebCodecs, por hardware si hay) es ~5 ms de ~80 por cuadro.
  También: al terminar un export, la luz vuelve a como estaba (antes quedaba la del último cuadro).
- **Previsualización** (al lado de Duración, como en After Effects): Alta, Mitad, Un tercio, Un cuarto. Baja la
  resolución del viewport mientras la timeline está abierta (píxeles cuadrados) y también la del mapa de profundidad
  interno del modelo (`zRes`, lo que más pesa por cuadro); en baja, los puntos se dibujan cuadrados. No cambia la
  exportación ni dónde aparecen los prismas. El navegador la recuerda.

## Prism (la Partícula de Pixel)

- Pixel y Prism son **una sola herramienta**. Sección **Particle**: **una sola partícula, la trama radial** (la que era
  Option C, `radialHT` en `prism-sprite.js`), a pedido. Controles: Change, Spread, Morph from / to. Cada píxel es un punto
  de color hasta **Morph desde**. Giro de la grilla fijo en 45°.
- **Morph** (de punto a partícula), en **Escala** (el zoom, lo que mueve la rueda): **Morph desde** (×17 por defecto:
  menos, son puntos) y **Morph hasta** (×285: enteras); entre los dos se reparte **toda** la animación de la partícula,
  pareja en escala (`prismGrow`). Antes iban en px en pantalla y el mismo valor caía en otro zoom con cada Tamaño del
  píxel o ventana ("un poco random"). En un video, el tiempo lo da la pista de Zoom. Cambio: todas a la vez, por tamaño
  (cada una por su parte del tamaño de la más grande) o escalonado. Se probaron y se sacaron: un morph por tiempo
  (Duración del morph) y una pista Reveal en la timeline.
- **La trama radial**: una grilla de 13 × 13 puntos en un parche redondo un cuarto más ancho que el disco, los más grandes en el
  medio y cada vez más chicos hacia afuera (tamaño = (1 − distancia / radio)^0,9). Al alejarte **los puntos se van uno a uno**
  hasta un solo círculo: ningún punto se mueve, cada uno escala de 100 % a 0 con curva suave (smoothstep, en un 8 % del
  tiempo) en su turno, los de afuera primero y cada anillo barrido por ángulo, cada turno un poco después del anterior
  (a 0,85 queda solo el del medio); al acercarte, al revés (de 0 a 100 %). El del medio crece hasta el disco entero (u³:
  poco al principio). Antes, el radio del parche se achicaba y todos los puntos a la vez se achicaban con él (la trama
  siempre entera): se cambió a pedido por el uno a uno. Usa Giro de la grilla (0°: en cuadrado, 45°: en rombo); las
  Subdivisiones, Espacio y Tamaño no se aplican. Se probó que el del medio creciera parejo y se comiera a los de al lado
  (cada uno achicándose al llegarle el borde): tapaba la trama, se veía un disco en un campo de puntos.
- **Partículas a mitad del morph, guardadas de un cuadro al otro** (`optKeep` / `liveOf` en `prism-sprite.js`): cada dibujo (color,
  tamaño, paso de 512) se hace una vez y sirve a todos los cuadros que lo piden; girar con el zoom quieto ya no dibuja
  nada (antes ~1.500 círculos estampados por cuadro: más de la mitad del tiempo). Presupuesto de 24 M píxeles, se van
  los usados hace más tiempo. La trama radial es el mismo dibujo en las 8 variantes (uno solo). Medido sin placa de video: girar con
  partículas, de 6 s a 2,4 s de página trabada; zoom con partículas, de 2,1 s a nada; alejarse, de 8 s a 1,3 s.
- Zoom hasta que la partícula mida ~450 px. Sin profundidad de campo (se probó y se sacó).
- **Código borrado (18/12, a pedido: "limpiá lo que no se usa")**: las demás partículas y todo lo suyo ya no están en
  `prism-sprite.js` (de ~1.550 a ~250 líneas: queda la trama radial, su caché y el vidrio de la lupa): Plano, Option A, B,
  D, E (y las de código E–L: subdividida, goo, metaballs, halftone de la rueda, racimo de Figma, tintas, trama fina),
  **Orbs** (círculos de Figma con vidrio), **Caracteres** (esfera de letras griegas) e **Imágenes** (fotos de
  `particles/`, carpeta borrada), con Desenfoque, Desplazamiento turbulento, Movimiento, Redondear, Vidrio y el shading
  de la marca. `PrismSprite.halftone` también (la lupa de Halftone usa `PrismSprite.radial`). Están en el historial de git
  (antes del commit "Limpieza: …" del 18/12) por si se quiere recuperar alguna. Un preset viejo con otra partícula abre
  esta (las claves que ya no existen se ignoran).

## Descartado

- **Orbs, Caracteres e Imágenes** (partículas de Pixel): se mandaron a descartes a pedido y su código se borró (18/12;
  ver Prism).

- **Transiciones** (`transiciones/`: Mapa de bits, Concéntrico, Giro): se mandó a descartes a pedido. Se sacó de la barra
  de arriba (`EXPLORATIONS` en `toolbar.js`); el código sigue en el repo y se abre por su dirección. Lo de arriba, en
  Estructura, la describe.
- **Transition** (transiciones de una foto a sus píxeles, con plantillas de barrido, radial, por luz, etc.): se hizo y
  se borró a pedido porque no funcionó. No volver a ofrecerlo igual.
- **Puntos estables al hacer zoom** (en Líneas, la grilla anclada al modelo, en mitades, con cada punto elegido por su
  lugar): se probó y se volvió al comportamiento de antes, a pedido: llenaba de puntos muy chicos que no daban definición.
- **Lupa con el halftone del objeto** (lo de abajo suavizado en su tono y leído con una sola trama fina, ×2, como el texto
  del frame de Figma): se probó y se volvió a la anterior (cada partícula subdividida en halftone, ×6), a pedido.
- **Separaciones** (cuatricromía con cuatro tintas de la marca, en trama de semitono): se hizo y se borró a pedido.
- En Transiciones: juntar Orden y Cuadrado en un tramo "Grilla" (los puntos llegando ya cuadrados): se probó y se volvió
  a los cuatro tramos, a pedido ("no funciona bien"). Los bordes de PNG y Comer bordes sí quedaron.

## Presets

- `presets.json` en la raíz: compartidos por todo el repo. Con `npm run dev`, "Guardar preset" escribe ahí (commit para
  compartirlo); sin eso, se guardan en el navegador y se descargan. Un preset es el look, nunca la cámara ni el modelo.
- **Borrar** (17/12): en el desplegable Preset, una **cruz** a la derecha de cada uno lo borra (pregunta antes) sin
  elegirlo. Los del repo solo con `npm run dev` (si no, avisa que se borran en `presets.json`). Compartido: un `<select>`
  con `data-del` muestra la cruz en su menú de DialKit y le manda `option-delete` (`toolbar.js`); `presetDelete`.
- **Guardar animación** (en Presets): guarda todo para hacer el mismo video otra vez: todos los parámetros (la cámara
  también), la timeline (pistas, curvas, Duración, Giro / Dispersión / Ruido, Cuadros, tamaño, formato) y el modelo de la
  fuente y de cada keyframe de Forma, como **cómo hacerlo** (fuente, sus ajustes y su encuadre, `fit`), no sus triángulos.
  Las imágenes van adentro (colores y profundidad en PNG, una vez cada una, `imgs`); un archivo 3D va con sus triángulos;
  un **video no entra**: al abrirla, se pide subirlo de nuevo. En la lista dice "(animación)". `srcNow`, `srcPack`,
  `srcModel`, `animLoad`. Si no entra en el navegador, se descarga.
