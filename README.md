# UMBRA: El pacto de las sombras

> Hackathon Código Facilito x AWS (11–14 dic 2026) · RPG 2D de fantasía oscura donde **cuanto más poder usas, más pierdes de ti**.

## 👉 Juega ahora: [umbra.amplify.app](https://umbra.amplify.app/)

No necesitas instalar nada: la demo está desplegada en línea con **AWS Amplify Hosting**. Solo abre el enlace en Chrome, Edge o Firefox, de preferencia en computadora con teclado y con el sonido activado.

|  |  |
|---|---|
| **Demo en línea** | https://umbra.amplify.app/ |

| **Equipo** | `Gerson Guerrero Hinojosa - 
                Aylin Herrera Martinez - 
                Dan Eliezer Rosales Salvador` |

## De qué trata

Nira entra al bosque de las sombras para salvar a su hermano Teo, enfermo. Una entidad le ofrece magia a cambio de recuerdos. Cada hechizo cuesta un recuerdo y aumenta la **corrupción**: la Sombra crece, la atmósfera se oscurece y la música cambia. Lo que Nira pierde y lo que decide conservar la llevan a uno de **tres finales**.

- Duración: 8–12 minutos.
- Tres escenarios: **El hogar** (cálido), **El bosque de las sombras** (pacto y magia) y **El santuario** (la verdad y la confrontación).
- Diario de recuerdos: los recuerdos perdidos aparecen distorsionados.
- La Sombra tiene 5 etapas visuales según la corrupción.
- Música adaptativa: cada escena y cada final tiene su propio tema, y el ambiente cambia con la corrupción.
- 3 ranuras de guardado independientes, con confirmación al sobrescribir y al borrar.

## Controles

| Tecla | Acción |
|---|---|
| Flechas / WASD | Mover |
| E | Interactuar |
| Enter / Espacio / E | Avanzar diálogos y confirmar en menús |
| T | Mostrar el texto completo de un diálogo |
| Q | Magia de sombra (cuesta 1 recuerdo, +1 corrupción) |
| J / Tab | Diario de recuerdos |
| Esc | Pausa: guardar, diario, estado de la ruta, sonido, música (normal/suave/apagada), pistas (guiadas/mínimas) y velocidad del texto |
| M | Silenciar / activar el sonido |

## Los tres finales

| # | Final | Cómo se alcanza |
|---|---|---|
| 1 | **Una vida prestada** (intermedio) | Cualquier otra combinación |
| 2 | **La que regresó** (malo) | Corrupción ≥ 5 |
| 3 | **El último recuerdo** (verdadero) | Vínculo ≥ 4, tres pistas de verdad y romper el pacto |

Para verlos sin jugar toda la historia: menú principal → **Probar finales**. Carga estados preparados y los resuelve con el mismo algoritmo que la partida real.

### El algoritmo de "cambio de ruta"

La historia es una sola. Las decisiones no ramifican el guion: modifican tres variables (**corrupción**, **vínculo** y **verdad**) y una función pura (`src/systems/RouteSystem.js`) las evalúa en orden de prioridad:

```
1. corrupción >= 5                          -> La que regresó
2. vínculo >= 4 Y verdad Y pacto roto       -> El último recuerdo
3. cualquier otro caso                      -> Una vida prestada
```

La corrupción tiene prioridad: la Sombra gana aunque el vínculo sea alto. La misma lógica, en forma de "tendencia", alimenta el ambiente en tiempo real.

## Uso de AWS

UMBRA se ejecuta por completo en el navegador, así que solo necesita **alojamiento estático**. Lo publicamos con:

| Servicio | Para qué se usa |
|---|---|
| **AWS Amplify Hosting** | Aloja y entrega por HTTPS y CDN el juego (HTML, módulos JavaScript, Phaser 3, fuente y manifest). Despliegue manual de un ZIP, sin servidor propio. |

- Se publica un ZIP mínimo (`index.html`, `src`, `public` y `customHttp.yml`).
- `customHttp.yml` configura las **cabeceras de seguridad** de Amplify: política de contenido (CSP) que bloquea scripts externos e incrustación, `nosniff`, sin referer y sin permisos de cámara, micrófono o ubicación.
- Las partidas se guardan en `localStorage` del navegador. El juego no envía partidas ni decisiones por la red.
- Decidimos no añadir Cognito, API Gateway, Lambda ni DynamoDB porque no hay cuentas ni sincronización que lo justifiquen.

Detalles de costos, procedimiento de publicación y alternativa con S3 + CloudFront: [docs/aws.md](docs/aws.md).

## Tecnologías

- **Phaser 3.90** + JavaScript (módulos ES), resolución interna 480×270 escalada proporcionalmente.
- Arte pixel art **generado por código** (canvas) y audio **procedural** con WebAudio. No hay archivos de imagen ni de música de terceros.
- Fuente Press Start 2P (incluida localmente).
- Pruebas automáticas con Node (reglas, rutas y guardado) y Playwright (navegador y rendimiento) en `tests/`.

## Estructura del proyecto

```
index.html
customHttp.yml                  cabeceras de seguridad para Amplify
public/                         Phaser, fuente y manifest de assets
src/main.js                     arranque de Phaser
src/state/GameState.js          estado central y eventos
src/data/                       memorias, decisiones, finales y diálogos
src/systems/                    guardado, memorias, decisiones, ruta, audio, atmósfera, entidad
src/art/                        generación procedural de sprites y escenarios
src/scenes/                     Boot, Menú, Ranuras, Hogar, Bosque, Santuario, Final, Interfaz
tests/                          pruebas de Node y Playwright
docs/                           documentación técnica
specs/                          especificación y plan del proyecto
```

## Documentación

| Documento | Contenido |
|---|---|
| [docs/hackathon-guide.md](docs/hackathon-guide.md) | Guía para el jurado: demo, recorridos comprobados, métricas y preguntas frecuentes |
| [docs/code-guide.md](docs/code-guide.md) | Recorrido por el código, de la tecla al final, con diagramas y puntos de mantenimiento |
| [docs/aws.md](docs/aws.md) | Publicación en AWS, costos y procedimiento |
| [docs/prueba-jugadores.md](docs/prueba-jugadores.md) | Guía para sesiones de prueba con jugadores nuevos |


## Créditos
Hecho con Phaser 3 para el hackathon de Código Facilito x AWS.
