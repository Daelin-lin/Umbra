# UMBRA: El pacto de las sombras

> Hackathon Código Facilito x AWS (11–14 dic 2026). Demo jugable de un RPG 2D de fantasía oscura: **cuanto más poder usas, más pierdes de ti**.

**Demo en línea:** https://umbra.amplify.app  
**Video de presentación:** `<PEGA_AQUÍ_EL_ENLACE_AL_VIDEO>`  
**Equipo:** `<NOMBRES>`

## Qué es

Nira entra al bosque de las sombras para salvar a su hermano Teo. Una entidad le ofrece magia a cambio de recuerdos. Cada hechizo cuesta un recuerdo y aumenta la corrupción; la entidad crece, la atmósfera cambia y la historia se encamina a uno de **tres finales**. Duración: 8–12 minutos, tres escenarios (hogar, bosque, santuario).

Documentación completa: [Diseño del juego](docs/DISENO.md) · [Despliegue en AWS](docs/DESPLIEGUE_AWS.md) · [Guion del video](docs/GUION_VIDEO.md)

## Uso de AWS

El juego es un sitio estático (HTML + JavaScript + Phaser 3), publicado con servicios de AWS (la demo corre en **AWS Amplify Hosting**):

| Servicio | Para qué se usa |
|---|---|
| **AWS Amplify Hosting** | Aloja y publica el juego (HTML, JavaScript, Phaser 3, assets) con HTTPS y CDN global. Es el enlace de la demo. |

Despliegue manual del zip del proyecto, sin servidor propio. Alternativa documentada: S3 + CloudFront. Pasos exactos en [docs/DESPLIEGUE_AWS.md](docs/DESPLIEGUE_AWS.md).

Detalles técnicos. RPG 2D en **Phaser 3 + JavaScript**. Resolución interna 480×270, escalada proporcionalmente. Duración: 8–12 minutos. Todo el arte y el audio se generan por código (puedes reemplazarlos, ver más abajo).

> Nombres usados (el guion no los daba, son fáciles de cambiar en `src/data/dialogues.js`): protagonista **Nira**, hermano **Teo**.

## 1. Cómo jugar

**No necesitas instalar nada.** La demo ya está desplegada en línea en AWS: solo abre el enlace en tu navegador (Chrome, Edge o Firefox, de preferencia en computadora con teclado):

### 👉 https://umbra.amplify.app

## 2. Controles

| Tecla | Acción |
|---|---|
| Flechas / WASD | Mover |
| E | Interactuar (en diálogos y menús también Espacio / Enter) |
| Q | Magia de sombra (cuesta 1 recuerdo, +1 corrupción) |
| J / Tab | Diario de recuerdos |
| Esc | Pausa (guardar, diario, estado de la ruta, sonido) |
| M | Silenciar / activar sonido |

## 3. Probar los 3 finales sin tocar código

En el menú principal: **Probar finales**. Cargan estados preparados y pasan por el algoritmo real de rutas:

- **Una vida prestada** (Final 1, intermedio)
- **La que regresó** (Final 2, malo)
- **El último recuerdo** (Final 3, verdadero)

Para conseguirlos jugando:

- **Final 3:** conserva vínculo ≥ 4 (promesa, canción y foto con Teo; conservar luciérnagas; anclas finales), reúne 3 pistas de verdad (preguntar el precio, tablilla, espejos, luciérnaga oculta) y elige *Romper el pacto*. Mantén la corrupción baja.
- **Final 2:** usa magia de más (luciérnaga oculta, espejo velado, ofrecer una luciérnaga a la Sombra) hasta llegar a corrupción 5.
- **Final 1:** cualquier otra combinación.

## 4. El algoritmo de "cambio de ruta"

Archivo: `src/systems/RouteSystem.js`. La historia es **una sola**; las decisiones no ramifican el guion, solo modifican tres variables del `GameState` (**corrupción**, **vínculo**, **verdad**). Al final, una función pura las evalúa **en orden de prioridad**:

```js
resolve(s):
  1. si corrupción >= 5                           -> "regreso"  (Final 2)
  2. si vínculo >= 4 Y verdad Y flags.pactBroken  -> "ultimo"   (Final 3)
  3. en cualquier otro caso                       -> "prestada" (Final 1)
```

- El **orden importa**: la corrupción gana aunque el vínculo sea alto.
- **Verdad** se activa al sumar 3 pistas (`TRUTH_THRESHOLD`).
- **Vínculo** sube con las decisiones cálidas (hogar, luciérnagas conservadas, anclas) y baja 1 si pierdes los recuerdos *promesa* o *voz*.
- **Corrupción** sube 1 con cada hechizo (más extras opcionales). La magia obligatoria (espinas del bosque y sello del santuario) garantiza corrupción mínima 2.
- `tendency()` usa las mismas variables para devolver *sombra / vínculo / neutra* en tiempo real y emite `routeChanged`; el ambiente y el menú de pausa ("Estado de la ruta") reaccionan a eso.
- Los umbrales son constantes al inicio del archivo: cámbialas para ajustar la dificultad.

Efectos visuales derivados del estado (`GameState.js`): etapa de la entidad (corrupción 0→0, 1→1, 2–3→2, 4→3, 5+→4) y nivel de atmósfera (0 cálido, 1–2 susurros, 3–4 presencia, 5+ sustitución, con música distinta).

## 5. Estructura

```
index.html
public/lib/phaser.min.js          Phaser 3.90
public/assets/manifest.json       reemplazo de sprites y fondos
src/main.js                       configuración de Phaser
src/state/GameState.js            estado central + eventos
src/data/                         memorias, decisiones, finales, diálogos
src/systems/                      Save, Memory, Decision, Route, Audio, Atmosphere, Entity
src/art/                          generación procedural de pixel art
src/scenes/                       Boot, Menu, Slots, Home, Forest, Sanctuary, Ending, UI
```

Guardado: 3 ranuras independientes en `localStorage` (`umbra_slot_1..3`), con confirmación al sobrescribir y al borrar. Depuración: en la consola, `UMBRA_STATE` expone el estado.

## 6. Reemplazar los sprites y fondos

1. Copia tu PNG a la carpeta indicada en `public/assets/manifest.json`.
2. Cambia `"enabled": false` a `true` para ese elemento.

Tamaños (sin espacio entre cuadros):

| Elemento | Imagen | Cuadros |
|---|---|---|
| `protagonist`, `brother` | 64×96 | 4 columnas × 4 filas de 16×24. Columnas: reposo / paso A / paso B / respiración. Filas: abajo / izquierda / derecha / arriba |
| `entity_s0` … `entity_s4` | 64×32 | 2 cuadros de 32×32 (una por etapa) |
| `bg_home`, `bg_sanct` | 480×270 | — |
| `bg_forest_a` (cálido), `bg_forest_b` (sombrío) | 960×270 | — |

Los fondos del bosque se mezclan según la corrupción, así que conserva el mismo encuadre en ambos.
