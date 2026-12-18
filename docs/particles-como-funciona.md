# Particles (Percepta): cómo funciona la herramienta y la partícula

Contexto para entender **Particles**, una herramienta web de la marca Percepta. Toma un modelo 3D, una foto, un video o un
GIF y lo dibuja como **puntos de color sobre líneas**, con la paleta de la marca. Es HTML + JavaScript estático, sin build,
y corre entero en el navegador. La interfaz está en inglés; abajo, los controles van con su nombre real entre comillas.

---

## 1. La idea en una frase

Todo se convierte en un **modelo 3D iluminado**. Ese modelo se recorre con **líneas paralelas que siguen su forma**, y
sobre cada línea se ponen **círculos**: **más grandes donde la superficie está en sombra, más chicos donde está iluminada,
y ninguno donde está muy iluminada**. El sombreado no sale de la cantidad de puntos ni de su color: sale del **tamaño** de
los puntos. Es como un grabado o un semitono de líneas (*line screen*), pero en 3D.

Hay reglas que no se rompen nunca:

- **Los puntos siempre están sobre una línea.** No hay puntos sueltos ni desordenados.
- **Los puntos nunca se superponen.** Entre dos círculos queda como mínimo el espacio de "Particle spacing".
- **Sobre una línea, los puntos van a distancias regulares** y quedan alineados en columnas.
- **Lo muy claro queda vacío:** el fondo (papel) se ve en las luces.

---

## 2. De la fuente al modelo 3D

Cualquier fuente termina siendo un modelo 3D (triángulos) que se puede girar:

- **Image** (fuente por defecto): la foto se levanta en relieve con su **mapa de profundidad**. Lo calcula una IA en el
  navegador (Depth Anything V2) y se guarda. Las líneas siguen esa profundidad aunque el relieve visible ("Depth") sea 0.
  En una imagen, el tono de cada punto es 80 % el de la foto y 20 % el de la luz de la escena.
  - **"Flat"** (toggle): la imagen sin profundidad. Las filas van rectas, todos los puntos son del mismo tamaño y lo que
    cambia es la **densidad**: hay más puntos donde la imagen es más oscura. El blanco queda vacío. Es el único caso en
    que el tono se da por densidad y no por tamaño.
- **Modelos incluidos:** Skyscraper, Building, Bridge (varios puentes, con Array para repetirlo), Procedural Building,
  Blocks, Shapes (cubo, esfera, toro, etc.) y **Logo** (el logo de Percepta: 12 esferas en un plano, una por cada
  círculo del logo).
- **Archivo 3D:** .obj, .fbx, .glb o .gltf.
- **Video y GIF:** cada cuadro es una imagen en relieve.

---

## 3. Luz y "oscuridad"

El modelo se renderiza en un buffer interno con profundidad, normales y luz:

- **Light → "Direction"** (0–360°, por defecto 220°) y **"Height"** (40°): de dónde viene la luz. Puede pasar por detrás
  del modelo y dejarlo a contraluz.
- **"Ambient"** (0,25): la luz de relleno; con más, las sombras se aclaran.
- **"Shadows"** (0,65): cuánto oscurecen las sombras proyectadas.

De esto sale, en cada lugar de la superficie, una **oscuridad** (*tone*): 0 es totalmente iluminado y 1 es sombra total.
Esa oscuridad decide el tamaño del punto que va ahí.

---

## 4. Las líneas

Las líneas son **curvas de nivel** del modelo visto desde la cámara, como los anillos de un toro de alambre:

- **"Line spacing"** (por defecto 5 px): la distancia entre líneas.
- **"Follow shape"** (0 a 1, por defecto 0,75): cuánto se curvan las líneas con la forma.
  - Con **0** son filas horizontales rectas, como un escáner.
  - Con **1** siguen del todo la superficie y abrazan el volumen (en una esfera, se curvan como paralelos).
  - Por dentro, el nivel de cada lugar es una mezcla: `nivel = (Y·(1 − f) + (Y·cos(inclinación) − profundidad)·f) / espaciado`.
    Cada línea es donde ese nivel pasa por un número entero.
- Las líneas **se cortan en los saltos de profundidad** (el borde de un edificio sobre lo que está atrás) para no unir
  superficies distintas.
- La herramienta **recorre la imagen en columnas** separadas por el tamaño del punto más el espaciado. Donde una columna
  cruza una línea hay un **candidato a punto**. Por eso, sobre cada línea, los puntos quedan a distancias regulares y
  alineados en columnas.

---

## 5. El tamaño de cada punto: así se hace el sombreado

Para cada candidato:

1. **"Threshold"** (0 a 90 %, por defecto ninguno): lo más claro que el umbral se vuelve 0 y el resto se reescala.
2. Se calcula su escala: `escala = oscuridad ^ (0,75 · Contrast / 1,6)`.
   - **"Contrast"** (0,5 a 12, por defecto 0,5) sube el exponente: los grises medios se achican y solo las sombras dan
     puntos grandes.
3. **Si la escala es menor que 0,08, no hay punto.** Así las luces quedan vacías.
4. El diámetro va de **"Min size"** (0,6 px) a **"Particle size"** (3 px): `diámetro = min + (max − min) · escala`.
5. Se colocan **primero los más oscuros**. Un candidato que quedaría a menos de `radio₁ + radio₂ + "Particle spacing"`
   de un punto ya puesto se descarta. Así **nunca se pisan**, y en las sombras ganan los grandes.

En resumen: **sombra = puntos grandes y juntos; medio tono = puntos medianos; luz = puntos chicos o ninguno.**
Las líneas siempre se leen porque todos los puntos viven sobre ellas. Si "Min size" = "Particle size", todos los puntos
miden lo mismo y el sombreado se pierde: solo queda la forma de las líneas.

Herramienta **"Depth"** (barra izquierda): dos manejadores sobre la imagen, Far y Near. Del lado Far los puntos se achican
hasta un cuarto de su tamaño, lo que da una sensación de profundidad de campo.

---

## 6. Color

El color **no** marca el sombreado (eso lo hace el tamaño), salvo en los modos "por luz":

- **"One color":** todos los puntos con una tinta, oscura (#111111) sobre blanco o clara (#FAFAFA) sobre negro.
- **"Palette"** (al azar): cada punto toma un color de la paleta de la marca: violeta #7B52D4, lila #B386FF, celeste
  #84BFFF, amarillo #F5B921, verde #6BCDAE y lavanda #E3DCFD. Nunca negro ni blanco, y **sin amarillo en modo claro**.
  El color de un punto sale de **su lugar en la línea** (un hash de su posición con la "Seed"), no de su orden en la
  lista. Por eso no parpadea cuando la luz cambia qué puntos aparecen.
- **"Monochrome":** paletas de 3 tonos de un color (Violet, Blue, Yellow, Green), elegidos **por la luz**.
- **"Gradients":** dos colores de la marca (70 / 30) con nombre de sector (Healthcare, Finance…). Pueden ser "Linear"
  (dos manejadores sobre la imagen) o "By light" (tres tonos de cada color según la luz).
- Los fondos son solo **#FAFAFA** (claro) o **#111111** (oscuro). El toggle claro / oscuro anima el cambio.

---

## 7. Girar sin parpadeo (modo Stable)

El conjunto de puntos se calcula **una vez** por cámara y parámetros, y queda **pegado a la superficie** del modelo. Se
guardan vistas cada 45° (8 alrededor) para que aparezcan las caras que estaban atrás. Al girar se mueven **los mismos
puntos**. Un punto que da la vuelta se achica hasta desaparecer cuando queda de canto o tapado por algo de adelante.
Cuando el giro termina, nada se vuelve a sortear.

---

## 8. Zoom y la partícula

Con la **rueda** (zoom, "Scale" hasta mucho aumento), cada punto crece en pantalla. Pasado cierto aumento, **cada punto se
convierte en una partícula**: una pequeña trama radial de puntos, como un logo en semitono.

### La forma de la partícula (la "trama radial")

- Es una grilla de **13 × 13 puntos**, girada 45° (en rombo), recortada en un **círculo** un cuarto más ancho que el disco.
- Los puntos son **más grandes en el centro y más chicos hacia afuera**: `tamaño = (1 − distancia / radio) ^ 0,9`.
- La partícula es **plana**: un solo color, el del punto, sin sombras ni relieve.

### El morph de punto a partícula

Lo maneja el zoom, de forma continua, entre dos valores de escala:

- **"Morph from"** (×17 por defecto): por debajo de este zoom, cada punto es un **disco plano** de color.
- **"Morph to"** (×285): desde este zoom, la partícula está **entera**.
- Entre los dos, el avance va en escala logarítmica: `g = 1 − log(zoom / from) / log(to / from)`. Con g = 1 es el disco
  y con g = 0 es la partícula abierta.
- **Acercándote:** el disco del medio se achica y los puntos de la trama **aparecen uno a uno**, del centro hacia
  afuera, recorriendo cada anillo por ángulo. Cada punto crece de 0 a 100 % con una curva suave, **sin moverse de su
  lugar**.
- **Alejándote:** al revés. Primero se van los de afuera, uno a uno, y el del medio crece hasta ser el disco.
- **"Change":** decide cuándo cambia cada partícula.
  - **All at once** (por defecto): todas a la vez.
  - **By size:** cada una según su tamaño; las grandes cambian antes.
  - **Staggered:** cada una con un desfase al azar, regulado por "Staggered".

Así, de lejos se ve la imagen hecha de líneas de puntos; de cerca, cada punto revela su propia trama. Es una estructura
fractal: puntos hechos de puntos.

---

## 9. La lupa ("Loupe")

Es una lupa de vidrio con refracción en el borde (herramienta de la barra izquierda):

- Sigue al mouse. Un clic la apoya, y apoyada se arrastra, se agranda desde sus manejadores y sale en las exportaciones.
- Adentro, **cada punto se ve como la partícula entera** (g = 0), sea cual sea el zoom de afuera.
- Tiene tres controles:
  - **"Magnification"** (×2 a ×16, también con la rueda sobre la lupa).
  - **"Size"**: agranda cada partícula desde su centro, sin hacer zoom.
  - **"Line spacing"**: junta o separa las líneas desde el medio de la lupa.

---

## 10. Timeline y exportación

- **Timeline con keyframes:** Rotation, Position, Zoom, Shape (morph entre modelos, reutilizando los mismos puntos),
  Depth, Particle size, Color, Light y Loupe.
  - Cada tramo tiene su curva: Smooth, Linear, Ease in, Ease out, Constant o una curva Bézier propia.
  - Como el morph de la partícula depende del zoom, **un keyframe de Zoom anima el paso de punto a partícula**.
- **Exporta** PNG (sin fondo), JPG (con fondo) y SVG (cada punto es un círculo vectorial), a ×1, ×2 o ×4, recortados a lo
  que se dibujó. También video MP4 (2K o Full HD), GIF o una secuencia de PNG siguiendo la timeline.
- **Presets:** guardan el look, nunca la cámara ni el modelo. "Save animation" guarda todo para rehacer el mismo video.

---

## 11. Parámetros principales y valores por defecto

| Control | Qué hace | Por defecto |
|---|---|---|
| Particle size | diámetro máximo (en la sombra) | 3 px |
| Min size | diámetro mínimo (en los medios tonos claros) | 0,6 px |
| Contrast | exponente tono → tamaño; más, solo las sombras dan puntos grandes | 0,50 |
| Threshold | lo más claro que esto queda vacío | ninguno |
| Line spacing | distancia entre líneas | 5 px |
| Particle spacing | espacio mínimo entre círculos | 0 |
| Follow shape | 0 filas rectas … 1 líneas que abrazan la forma | 0,75 |
| Direction / Height | de dónde viene la luz | 220° / 40° |
| Ambient / Shadows | luz de relleno / fuerza de las sombras | 0,25 / 0,65 |
| Morph from / to | zoom donde el punto empieza / termina de ser partícula | ×17 / ×285 |
| Change | cuándo cambia cada partícula | All at once |
| Seed | qué color le toca a cada punto en Palette | 1 |

---

## 12. Reglas de diseño de la marca (para no romperlas)

- Blanco #FAFAFA y negro #111111, solo como fondo o como tinta de "One color".
- El amarillo no aparece en modo claro, salvo en Monochrome y Gradients.
- Partículas planas: un color por círculo, sin brillo ni sombra.
- Lo que no funcionó y se descartó: puntos sueltos fuera de las líneas (el antiguo "Chaos"), grillas cuadradas, bloom,
  contornos, partículas con vidrio, fotos o caracteres.
