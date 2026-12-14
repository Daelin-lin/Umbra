# UMBRA: El pacto de las sombras — demo jugable

RPG 2D de fantasía oscura en **JavaScript**. Resolución interna 480×270, escalada proporcionalmente. Duración: 8–12 minutos. Todo el arte y el audio se generan por código (puedes reemplazarlos, ver más abajo).


## 1. Cómo ejecutarlo

El juego usa módulos ES, así que **no funciona abriendo `index.html` con doble clic**: necesita un servidor local.

```bash
cd UMBRA
python -m http.server 8081 --bind 127.0.0.1
# o bien
npm start                          # llama al mismo servidor de Python
```

Abre `http://127.0.0.1:8081/`. Phaser y la fuente ya vienen incluidos en `public/`, no necesita internet.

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

1. Crea la carpeta si falta y copia tu PNG a la carpeta indicada en `public/assets/manifest.json`.
2. Cambia `"enabled": false` a `true` para ese elemento.

Tamaños (sin espacio entre cuadros):

| Elemento | Imagen | Cuadros |
|---|---|---|
| `protagonist`, `brother` | 64×96 | 4 columnas × 4 filas de 16×24. Columnas: reposo / paso A / paso B / respiración. Filas: abajo / izquierda / derecha / arriba |
| `entity_s0` … `entity_s4` | 64×32 | 2 cuadros de 32×32 (una por etapa) |
| `bg_home`, `bg_sanct` | 480×270 | — |
| `bg_forest_a` (cálido), `bg_forest_b` (sombrío) | 960×270 | — |

Los fondos del bosque se mezclan según la corrupción, así que conserva el mismo encuadre en ambos.

## 7. Preparar la demo

- [Recorrido del código](docs/code-guide.md) · [Guion y resultados](docs/hackathon-guide.md) · [Despliegue AWS](docs/aws.md)
- Ejecuta los comandos desde esta carpeta. El juego usa teclado y navegador de escritorio. El perfil y el origen deben mantenerse para recuperar partidas. Python 3 sirve la web sin descargar dependencias.
- Para pruebas de lógica usa Node 22 o 24 y ejecuta `node --test`. Los avisos sobre datos inválidos y cuota son intencionales.
- Para la prueba visual automatizada se requiere Chrome instalado y Python 3.12 con Playwright y PyYAML. En PowerShell, usa un entorno aislado como sigue.

```powershell
python -m venv .venv
.venv/Scripts/python -m pip install playwright==1.66.0 pyyaml
.venv/Scripts/python tests/browser.py
$env:BROWSER='msedge'
.venv/Scripts/python tests/browser.py
```

- Con Biome 2.3.11 se puede repetir la revisión con `biome lint --only=correctness/noUnusedImports --only=correctness/noUnusedVariables --only=correctness/noUndeclaredVariables src tests/game.test.js`. Para Python usa `ruff check tests`.
- Genera el paquete con `python tests/package.py` (biblioteca estándar). Para probar el ZIP extraído, ejecuta el script browser.py por ruta absoluta desde la carpeta extraída.
- El HTML independiente entregado originalmente es una referencia congelada. Las modificaciones se hacen en src y se sirven con index.html.

## 8. Desarrollo guiado por especificaciones

Spec Kit 1.5.0 para Codex y PowerShell está inicializado en .specify y .agents/skills. Consulta [especificación](specs/001-umbra-web/spec.md), [plan](specs/001-umbra-web/plan.md) y [tareas](specs/001-umbra-web/tasks.md). Para verificar los artefactos desde PowerShell:

```powershell
$env:SPECIFY_FEATURE='001-umbra-web'
./.specify/scripts/powershell/check-prerequisites.ps1 -Json -RequireSpec -RequireTasks -IncludeTasks
```

Las ocho skills de dominio son locales. Se incluyen las instrucciones Markdown y licencias MIT de [token-efficient-workflow](https://github.com/Creativebrook/codex-token-optimizer-kit/tree/main/codex-home/skills/token-efficient-workflow) y [context-compression](https://github.com/muratcankoylan/Agent-Skills-for-Context-Engineering/tree/main/skills/context-compression), sin instaladores externos ni automatizaciones. Las licencias de Phaser y la fuente se encuentran junto a sus archivos públicos.


## 9. Segunda refactorización

La comparación de complejidad, el alcance de las 15 pruebas y el método de medición están en la [guía del hackathon](docs/hackathon-guide.md#segunda-refactorización--comparación-con-la-primera-entrega). Ejecuta `node docs/complexity.mjs` con Acorn 8.15.0 para repetir el análisis.

## 10. Tercera refactorización

Consulta [métricas, duplicación y pruebas de la tercera entrega](docs/hackathon-guide.md#tercera-refactorización). Las secciones anteriores documentan las entregas de referencia. Esa entrega incluye 18 pruebas y los recorridos de navegador incluyen el regreso al menú desde cada final.

## 11. Cuarta refactorización

La [comparación con la tercera entrega](docs/hackathon-guide.md#cuarta-refactorización) incluye las métricas de los 25 módulos y los resultados de las 19 pruebas de Node y de los recorridos en Chrome y Edge.

## 12. Quinta refactorización

Consulta las [mediciones de rendimiento y memoria](docs/hackathon-guide.md#quinta-refactorización). La suite de Node incluye 21 pruebas. Desde la raíz, ejecuta `python tests/performance.py` con Chrome, Playwright y PyYAML para repetir la medición local.

## 13. Sexta refactorización

Consulta la [comparación de arranque y FPS](docs/hackathon-guide.md#sexta-refactorización) y los [ensayos individuales](docs/frames.json). Ejecuta `node --test` para las pruebas de lógica y `python tests/browser.py` para los recorridos. Con las mismas dependencias, `python tests/performance.py --frames` mide el menú y los cuadros en el bosque. Añade `--slow` para limitar la CPU durante el movimiento. La opción `--baseline RUTA` permite comparar con una copia extraída de la versión anterior que contenga index.html.

## 14. Séptima refactorización

La [guía de rendimiento bajo estrés](docs/hackathon-guide.md#séptima-refactorización) explica el diagnóstico, las pruebas y las [mediciones de Chrome](docs/stress.json). La suite incluye 25 pruebas de Node. El recorrido de navegador compara la imagen de los árboles en tres posiciones de cámara y dos niveles de brillo. Para contar los dibujos y cambios de mezcla en WebGL, ejecutar `python tests/performance.py --frames --slow --webgl`. Este modo añade instrumentación y se mide por separado.

## 15. Octava pasada · Jugabilidad

Pulsa **Esc** durante la exploración para elegir **Pistas guiadas** o **Pistas mínimas** y ajustar la lectura. En un diálogo, **T** cambia el ritmo y **E**, **Enter**, **Espacio** o un clic avanzan el texto. La lectura inmediata muestra la frase completa y espera tu confirmación. Los ajustes se conservan al cambiar de capítulo y se restablecen al recargar la página.

Junto a un obstáculo, usa **E** para examinar y **Q** para consultar el coste de la magia. Al explorar, **Esc** cancela la elección de recuerdo. La decisión final del ritual mantiene su carácter definitivo.

Consulta los [cambios y resultados](docs/hackathon-guide.md#octava-pasada) y el [guion para probar el juego con jugadores](docs/prueba-jugadores.md).

Capturas del bosque en Chrome · [Acciones junto al muro](docs/muro.png) · [Elección del recuerdo](docs/magia.png)

## 16. Novena pasada · Dirección visual

La chimenea y las brasas acompañan a Teo. En el bosque, la luz del sol da paso a una luna creciente y la silueta de Nira recibe un contraluz progresivo. En el santuario, los vitrales proyectan luz sobre las baldosas y las chispas señalan las runas. Los iconos del diario reaparecen en cada tarjeta final, dorados para los recuerdos conservados y tenues para los perdidos.

Consulta el [informe visual y las pruebas](docs/hackathon-guide.md#novena-pasada) y los [resultados individuales](docs/visual-results.json).

## 17. Décima pasada · Sonido

Pulsa una tecla o haz clic para activar el audio. Durante la partida, M silencia o reactiva toda la mezcla. En Esc → Música puedes elegir normal, suave o apagada y conservar los efectos y el ambiente. El ajuste dura la sesión.

La nana de Teo cambia según el capítulo. Escucha el bosque antes y después de acumular corrupción y compara los cierres de las tres rutas. Toda la música se sintetiza localmente. El reproductor UMBRA-sonido.html se distribuye por separado para mantener las grabaciones fuera del juego.

Consulta las [pruebas de sonido](docs/hackathon-guide.md#décima-pasada).
 
## 18. Nira y Teo en movimiento

Nira y sus dobles usan cuadros de 36 × 51 píxeles. Teo usa cuadros de 30 × 42 y el mismo rostro en la cama y de pie. Las hojas generadas tienen cuatro columnas y ocho filas. Los primeros 16 cuadros mantienen el orden original. Los cuadros 16 a 23 corresponden al perfil izquierdo y los cuadros 24 a 31 al derecho. Las hojas externas de 16 cuadros conservan su animación anterior.

La caminata lateral alterna apoyo, impulso y elevación de cada pie. El torso se desplaza un píxel después de escalarlo para estabilizar el rostro. La colisión sigue centrada en los pies y mide 8 × 5.

Las pruebas de navegador comprueban las alturas en los finales y los ocho pasos de cada perfil en los cinco niveles de marca y en Teo. También verifican el contacto con el suelo y la estabilidad de la cara.
