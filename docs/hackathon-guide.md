# UMBRA ante el jurado

## Presentación de 30 segundos

Nira quiere salvar a Teo. La magia permite avanzar pero consume recuerdos personales. El jugador ve el coste en el diario, en la presencia de la Sombra y en el desenlace. Con el mismo recorrido físico, una promesa, una pista o el recuerdo sacrificado cambian lo que Nira puede recuperar. El equipo puede explicar cada resultado mirando el estado de la partida.

## Demo de tres minutos

1. Abrir el menú en un navegador de escritorio con sonido habilitado. Mostrar Nueva partida y elegir una ranura vacía. Avanzar con Enter. Moverse con WASD, hablar con Teo con E y abrir el diario con J. Mostrar el estado desde Esc.
2. Para ahorrar tiempo, preparar antes una partida en el bosque tras aceptar el pacto. Cargarla, acercarse a las espinas y pulsar Q. Elegir la canción. Mostrar el cambio en el diario y la corrupción. Volver a guardar desde pausa antes de salir.
3. En Probar finales elegir El último recuerdo. Explicar que se usa un estado preparado y se registra el final como visto. Mostrar RouteSystem.resolve y contrastar el caso de corrupción 5. Reservar la campaña completa para una demostración más larga.

## Recorridos comprobados con las escenas

En todos, leer la carta y mirar por la ventana antes de salir. Aceptar el pacto, entregar canción en la barrera y rostro en el sello. Ambos recuerdos carecen de penalización de vínculo.

| Resultado | Decisiones restantes |
|---|---|
| Una vida prestada | Interrumpir el ritual. Con dos hechizos previos, la corrupción sube a 3. Elegir un recuerdo y un ancla. |
| La que regresó | Entregar el último recuerdo. La corrupción pasa de 2 a 5 y tiene prioridad. |
| El último recuerdo | Antes de salir, prometer, cantar y examinar la foto. Preguntar por el precio antes de aceptar. Mirar los dos espejos normales, romper el pacto y aferrarse a la promesa. El vínculo llega a 4 con tres pistas y corrupción 2. |

## Evidencia histórica de la primera entrega

| Indicador | ZIP original | Primera entrega |
|---|---:|---:|
| Módulos de juego | 25 | 25 |
| Líneas físicas de JavaScript en src | 2481 | 2598 |
| Bibliotecas de ejecución | Phaser 3.90.0 | Phaser 3.90.0 |
| Archivos de juego, sin licencias ni cabeceras | 29 | 29 |
| Bytes de esos archivos | 1 371 205 | 1 374 006 |
| ZIP comparable con DEFLATE, bytes | 391 927 | 392 956 |
| Mediana hasta menú activo, ms | 678 | 658 |
| Pruebas de Node suministradas | 0 | 11 aprobadas |
| Autoguardado al entrar al bosque | Home, capítulo 2 | Forest, capítulo 2 |

No hay compilación. El ZIP de publicación incluye además dos licencias y customHttp.yml. El proyecto completo suma herramientas SDD, pruebas y guías. La validación y el formato aumentaron el código. Se retiraron importaciones sin uso en tres módulos. Se unificaron tres búsquedas de proximidad con distancia al cuadrado, se evitó una copia JSON intermedia por guardado y se consolidó la notificación de cambio de cada decisión. No se midieron complejidad ciclomática, memoria ni FPS.

Medición local exploratoria en Chrome sin interfaz, 960 × 540, servidor Python por loopback. Cinco contextos nuevos por versión, primero el original. Se consultó performance.now() en el primer cuadro observado con UMBRA.scene.isActive('Menu'). Original en ms 1315, 764, 651, 662, 678. Entrega 658, 647, 656, 673, 658. La variabilidad y el orden impiden concluir una mejora estable. Para reproducir el defecto original, usar la transición de tests/browser.py en la copia inicial con perfil vacío y comparar la ranura 1.

Node verificó las reglas, BFS, distancias, errores de almacenamiento y recuperación. Playwright ejecutó el ZIP extraído con cabeceras locales en Chrome y Edge. Probó menú por teclado, recarga, reinicio del bosque y tres rutas. Se automatizaron respuestas y posiciones, se omitieron diálogos y esperas y se verificó la entrada a Ending. No se validó cada colisión, la reproducción completa de las cinemáticas ni la calidad del audio. Quedan Firefox, Safari, dispositivos táctiles y AWS real. Biome comprobó referencias, variables e importaciones, y Ruff revisó los scripts Python.

## Preguntas frecuentes

**¿Por qué no usar un árbol de historias?** Hay tres mundos en secuencia. Las diferencias dependen de variables. Reglas ordenadas de coste constante permiten explicar el resultado sin duplicar escenas. BFS comprueba enlaces y los recorridos prueban ejemplos alcanzables.

**¿Cómo se evita repetir una recompensa?** DecisionSystem.apply registra el identificador antes de aplicar los efectos. Un segundo intento normal devuelve false.

**¿Qué ocurre si falla el almacenamiento?** Una ranura inválida queda identificada y se puede borrar o sobrescribir con confirmación. Si falla el primer guardado se avisa al jugador. El autoguardado posterior puede fallar por cuota. Las partidas son locales, editables y sin sincronización.

**¿Qué aporta AWS?** Amplify Hosting permitiría distribuir la misma versión por HTTPS sin mantener servidores de juego. El navegador ejecuta la historia. El paquete está preparado para subirlo con autorización. Consultar docs/aws.md para costes y límites.

## Segunda refactorización · comparación con la primera entrega

| Medida sobre los 25 módulos de src | Antes | Después |
|---|---:|---:|
| Líneas físicas | 2598 | 2576 |
| Líneas con código | 2253 | 2246 |
| Bytes de JavaScript propio | 162 876 | 159 523 |
| Funciones, incluidos callbacks | 519 | 507 |
| Complejidad ciclomática máxima | 36 | 17 |
| Suma de complejidades por función | 1268 | 1207 |
| Media por función | 2,44 | 2,38 |
| Funciones por encima de 10 | 19 | 18 |
| ZIP para Amplify, bytes | 396 161 | 395 203 |
| Pruebas de Node aprobadas | 11 | 15 |

El mayor cambio está en las funciones con más ramas. drawHuman pasó de 36 a 17 al compartir el dibujo de brazos y piernas y separar el perfil. parseSlot pasó de 32 a 11 al delegar posición, progreso y recuerdos. WorldScene.update pasó de 25 a 12 al aislar la prioridad de los controles. Parte de la reducción local se explica por mover decisiones a funciones auxiliares. La suma incluye esas funciones y añade un punto base por cada una. La reducción de líneas con código fue pequeña.

Se compararon 120 combinaciones de personaje, dirección base, cuadro y marca mediante una huella de las operaciones de dibujo. Se comprobaron las 256 combinaciones de teclas con y sin bloqueo, la tabla visual de corrupción y la animación de texturas externas simuladas. Chrome y Edge recorrieron el nuevo ZIP con las cabeceras locales. Se probó también cambiar de ranura, avanzar un diálogo y saltar una opción deshabilitada por teclado. La prueba separa las pulsaciones de navegación 200 ms. No caracteriza la entrada simultánea en menús. Siguen vigentes los límites de la automatización descritos arriba. No se volvió a medir el arranque.

### Cómo repetir las métricas

Usar Node 24 y Acorn 8.15.0. En la raíz, instalar el analizador de desarrollo con `npm install --no-save --package-lock=false acorn@8.15.0` y ejecutar `node docs/complexity.mjs`. Para evaluar otra copia usar `node docs/complexity.mjs RUTA_A_SU_SRC`. El analizador queda fuera del paquete web.

El script cuenta un punto por función y uno por cada if, bucle, catch, rama case con condición, expresión ternaria, operador lógico, asignación lógica, parámetro o patrón con valor predeterminado y operación de encadenamiento opcional. Las funciones anidadas se cuentan por separado. Se excluye el código de nivel superior de la complejidad por función. Para las líneas con código cuenta las que contienen al menos un token de JavaScript. Se excluyen bibliotecas, documentación y pruebas.


## Tercera refactorización

Se utilizó el mismo cálculo de complejidad ciclomática de la segunda entrega, con Acorn 8.15.0 y los 25 módulos de src. Se añadió una medición de coincidencias exactas.

| Indicador | Segunda entrega | Tercera entrega |
|---|---:|---:|
| Funciones por encima de 10 | 18 | 0 |
| Máximo por función | 17 | 10 |
| Promedio | 2,38 | 2,23 |
| Suma de complejidades | 1207 | 1191 |
| Funciones y callbacks | 507 | 533 |
| Decisiones contabilizadas (suma menos funciones) | 700 | 658 |
| Ventanas repetidas de 40 tokens | 62 | 0 |
| Líneas físicas | 2576 | 2749 |
| Líneas con código | 2246 | 2396 |
| Bytes de src | 159 523 | 158 973 |
| Bytes del ZIP web | 395 203 | 395 583 |
| Pruebas de Node aprobadas | 15 | 18 |

**Qué cambió.** La magia del bosque y la interrupción del ritual comparten el coste. Las opciones de pausa incluyen la acción correspondiente. Se comparte la navegación que omite opciones deshabilitadas y el paso desde menú o ranuras al mapa guardado. Se redujo el dibujo repetido de cabello, humo y arcos del santuario. Se retiraron métodos base sin uso y el bucle que siempre salía tras una sola elección en la tarjeta final. El nuevo código tiene más líneas por las funciones extraídas y el desarrollo de instrucciones antes agrupadas. La suma desciende poco porque cada función adicional tiene un coste base.

**Cómo leer la duplicación.** Ejecutar `node docs/complexity.mjs` con la dependencia de desarrollo indicada en la sección anterior. El campo repeatedWindows recorre cada archivo por separado y compara ventanas de 40 tokens consecutivos en todo src. Ignora espacios y comentarios entre tokens, distingue literales e identificadores, y cuenta cada repetición después de la primera. Las ventanas pueden solaparse. Cero significa que no encontró coincidencias exactas de ese tamaño. Puede quedar lógica equivalente escrita de otra manera o fragmentos menores.

**Pruebas.** Se añadieron casos para los parámetros y orden de once efectos de audio, el bloqueo del ritual por corrupción y la cancelación de magia. Los 18 casos pasaron. Biome y Ruff pasaron las comprobaciones de la sección 7 del README. En Chrome y Edge se probó el ZIP extraído, incluyendo navegación por teclado, carga y reinicio del bosque, dos cambios de sonido en pausa y los tres desenlaces hasta la tarjeta final y el regreso al menú. Las pruebas de rutas programan posiciones y elecciones, omiten diálogos y aceleran esperas. No son partidas manuales completas.

**Controles visuales.** Con el mismo Chrome, se compararon las huellas SHA-256 de la representación PNG de los 68 lienzos de textura disponibles al llegar al menú en ambas versiones. Coincidieron las 57 claves comunes y el conjunto completo de 68 huellas con sus repeticiones, incluidas las claves temporales. Los archivos de src/data permanecieron idénticos byte por byte. No se midieron de nuevo tiempos de carga ni FPS. No hubo despliegue.

## Cuarta refactorización

Se ejecutó `node docs/complexity.mjs` sobre las dos versiones de los 25 módulos de `src` con el mismo analizador y las mismas reglas.

| Métrica | Tercera | Cuarta |
|---|---:|---:|
| Líneas físicas | 2749 | 2710 |
| Líneas con tokens | 2396 | 2356 |
| Funciones | 533 | 528 |
| Complejidad total | 1191 | 1172 |
| Complejidad media | 2,23 | 2,22 |
| Complejidad máxima | 10 | 10 |
| Funciones por encima de 10 | 0 | 0 |
| Ventanas repetidas de 40 tokens | 0 | 0 |
| Bytes de código fuente | 158973 | 157188 |
| Bytes del ZIP web | 395583 | 395108 |

Se compartieron las introducciones de capítulo, la búsqueda de objetos cercanos y los controles de menús y paneles. Parte de las 39 líneas ahorradas procede de escribir listas narrativas de un solo elemento en una línea. Los árboles de sintaxis de los cuatro módulos de datos coinciden al excluir posiciones. También coincidieron las 68 huellas de texturas disponibles al llegar al menú, incluidas las 57 con claves comunes.

Pasaron las 19 pruebas de Node, incluida la regresión que evita procesar dos veces el mismo evento de teclado al cambiar de panel. El ZIP web superó las comprobaciones de empaquetado. En Chrome y Edge se verificaron las elecciones, el cierre del panel informativo y del diario y las tres rutas hasta el regreso al menú. Los recorridos aceleran esperas, fijan posiciones y automatizan decisiones. Queda fuera de esta comprobación una partida manual completa.

## Quinta refactorización

El aviso de interacción actualiza el texto y el color solo cuando cambian. La posición sigue al jugador. Como las luces son fijas, la sombra se recalcula al cambiar de posición. Si se añaden luces móviles, habrá que invalidar esa caché al moverlas. Los árboles comparten el cálculo del tinte. Las dos sombras de corrupción leen un historial circular común con retrasos de 22 y 48 cuadros.

| Medición | Cuarta | Quinta |
|---|---:|---:|
| Arranque hasta detectar la atmósfera del bosque (ms) | 734,2 | 849,0 |
| Recursos registrados en el arranque | 28 | 28 |
| 2000 actualizaciones junto a la tablilla (ms) | 151,9 | 2,6 |
| 2000 actualizaciones en movimiento (ms) | 93,1 | 3,2 |
| Registros de posición retenidos | 70 | 48 |
| Registros nuevos por 2000 actualizaciones tras calentar | 4000 | 0 |
| Heap JS tras recolección (bytes) | 6169112 | 5955084 |
| Líneas físicas / con tokens | 2710 / 2356 | 2755 / 2396 |
| Funciones / complejidad total | 528 / 1172 | 529 / 1181 |
| Complejidad media / máxima | 2,22 / 10 | 2,23 / 10 |
| Funciones por encima de 10 / ventanas repetidas de 40 tokens | 0 / 0 | 0 / 0 |

**Método.** Se ejecutó `python tests/performance.py` sobre cada paquete extraído, en Chrome local sin ventana, con un contexto nuevo por ensayo. La tabla presenta medianas de tres ensayos. El arranque incluye navegación y detección de la escena, con rangos de 725 a 1866 ms y de 679 a 1847 ms. La dispersión impide concluir que cambió de forma sostenida.

Se detuvo el bucle de Phaser y se activaron las dos sombras. Tras 500 ciclos de calentamiento por modo se tomaron cinco lotes por modo y ensayo, usando la mediana de cada grupo. Se midieron updateShadows, updateInteract y la actualización de atmósfera con pasos de 16 ms, sin susurros. El recorrido móvil repite las coordenadas x de 240 a 399 a la altura de la tablilla. Los tiempos excluyen el renderizado completo y la física. No equivalen a FPS. El heap de JavaScript depende del motor y excluye memoria gráfica y nativa. El conteo de muestras por identidad se hizo después de medir el heap. Ver [datos por ensayo](performance.json).

**Verificación.** Pasaron las 21 pruebas de Node, los tres desenlaces automatizados en Chrome y Edge, el empaquetado y los controles de sintaxis y análisis estático. Las 68 huellas de texturas del menú coinciden con la cuarta versión. Los recorridos acelerados no cubren una partida manual completa.

## Sexta refactorización

La carga da prioridad a Phaser y a las texturas del menú. Los mapas y las animaciones se preparan a los 50 ms de abrir el menú o al salir antes. Los accesos directos preparan todo en el arranque. Se conserva el fundido de 900 ms. Medir el menú activo no equivale a medir el fin del fundido ni la carga de todo el arte.

Los lotes de WebGL admiten 512 elementos y hasta 8 texturas. La interfaz omite la simulación física. Un solo grupo estático gestiona los muros. El bosque oculta el fondo inferior cuando lo cubre por completo la textura generada, sin aplicar esa suposición a las imágenes externas. La entidad mantiene su animación y termina la interpolación vertical cuando faltan menos de 1/64 de píxel para alcanzar la altura objetivo. Solo se solicita ordenar los personajes cuando cambia su profundidad.

| Mediana | Quinta | Sexta |
|---|---:|---:|
| Menú activo (ms) | 717.800 | 542.050 |
| Recursos al detectar el menú | 28.000 | 28.000 |
| FPS | 60.089 | 60.152 |
| Intervalo p95 (ms) | 16.900 | 16.900 |
| Tiempo medio de Phaser por cuadro (ms) | 0.725 | 0.725 |
| Solicitudes para ordenar la escena | 1445.000 | 187.000 |
| FPS con CPU limitada 20× | 27.720 | 26.307 |
| Intervalo p95 con CPU limitada (ms) | 62.050 | 62.300 |
| Tiempo medio de Phaser con CPU limitada (ms) | 23.428 | 23.787 |
| Complejidad máxima | 10 | 10 |
| Funciones por encima de 10 | 0 | 0 |
| Funciones | 529 | 528 |
| Complejidad total | 1181 | 1191 |
| Complejidad media | 2,23 | 2,26 |
| Líneas físicas | 2755 | 2798 |
| Líneas con tokens | 2396 | 2433 |
| Secuencias repetidas de 40 tokens | 0 | 0 |

**Medición reproducible.** Desde la raíz extraída, ejecutar una vez `python tests/performance.py --frames --baseline RUTA_QUINTA` y dos veces el mismo comando añadiendo `--slow`. Se usó Chrome local sin ventana, WebGL, pantalla de 960 × 540 y lienzo de 480 × 270, con contextos nuevos y orden alternado. Cada ejecución genera cuatro pares. El primer cuadro de animación que detecta el menú activo marca el tiempo desde la navegación. El ensayo de estrés limita la CPU por un factor de 20 solo después del arranque. Se hicieron dos series por la variación entre ensayos. Véanse [todas las muestras de la comparación final](frames.json).

El recorrido mantiene D durante cuatro segundos en el bosque con corrupción 5, pacto y entidad, tras 1,2 segundos de calentamiento. Se cuentan eventos postrender de Phaser por segundo y se calcula el percentil 95 de sus intervalos. El tiempo medio entre prestep y postrender incluye el envío del dibujo y no mide la finalización en la GPU. Las solicitudes de ordenación se pueden agrupar en una sola operación. Las cifras locales no predicen tiempos en AWS o en otros dispositivos.

**Interpretación.** El menú se activó un 24,5 % antes en la mediana de cuatro pares. Las solicitudes de ordenación bajaron un 87,1 %. Los FPS normales se mantuvieron cerca de 60 y el tiempo medio por cuadro quedó prácticamente igual. En ocho pares con CPU limitada, la mediana de FPS cayó un 5,1 %. Con la dispersión observada, no se demostró una mejora sostenida de FPS.

**Pruebas.** Pasaron las 24 pruebas de Node, los tres finales en Chrome y Edge, el acceso rápido al salir del menú, las colisiones del muro de espinas antes y después de abrirlo, el análisis estático y el empaquetado. Se mantuvieron las 68 huellas de texturas. Se repitió también la medición aislada de la quinta entrega. Las medianas fueron 1,6 ms en reposo y 3,2 ms en movimiento por 2000 actualizaciones, con 48 registros de posición reutilizados. Los recorridos automatizados aceleran diálogos y no sustituyen una partida manual completa.

## Séptima refactorización

El perfil de CPU de Chrome indicó actividad recurrente en el envío de datos a WebGL, los cambios de lote y las animaciones de Phaser. Antes, cada árbol se dibujaba seguido de sus ojos con mezcla aditiva. Intercalar esos modos obligaba al motor a enviar lotes pequeños. Las copas están separadas, por lo que los 14 ojos pueden compartir una capa justo por encima de los árboles. Una transición conjunta conserva las opacidades por nivel y la duración de 1800 ms. Se ocultan también los elementos vacíos del aviso inferior.

| Medición | Sexta | Séptima |
|---|---:|---:|
| FPS con CPU limitada 20× | 21.52 | 26.57 |
| Intervalo p95 bajo carga (ms) | 65.45 | 59.25 |
| Tiempo de Phaser bajo carga (ms por cuadro) | 31.25 | 24.32 |
| FPS normales | 60.08 | 60.12 |
| Intervalo p95 normal (ms) | 16.95 | 16.95 |
| Tiempo de Phaser normal (ms por cuadro) | 0.74 | 0.71 |
| Menú activo (ms) | 662.70 | 601.95 |
| Recursos al detectar el menú | 28.00 | 28.00 |
| Dibujos WebGL por cuadro | 18.00 | 12.00 |
| Envíos de datos por cuadro | 18.00 | 12.00 |
| Cambios de mezcla por cuadro | 17.00 | 11.00 |
| Máximo ciclomático | 10 | 10 |
| Funciones por encima de 10 | 0 | 0 |
| Complejidad total | 1191 | 1190 |
| Funciones | 528 | 526 |
| Líneas físicas / con tokens | 2798 / 2433 | 2808 / 2442 |
| Ventanas repetidas de 40 tokens | 0 | 0 |

**Método.** Se repitió el recorrido de la sexta entrega sobre las dos versiones extraídas del ZIP en el mismo equipo, con Chrome sin ventana y WebGL. Se alternó el orden de cada par. Se usaron cuatro pares normales y ocho con CPU limitada 20× durante el movimiento. Cada recorrido dura cuatro segundos después de activar la corrupción máxima y calentar el bosque durante 1,2 segundos. Se informa la mediana por versión. El percentil 95 corresponde al intervalo entre dos eventos postrender. La detección del menú mide el tiempo desde el inicio de la navegación, antes de limitar la CPU. Las muestras de la entrega anterior se conservan como referencia histórica y no se mezclan con las actuales.

Repetir `python tests/performance.py --frames --baseline RUTA_SEXTA` desde la séptima entrega. Añadir `--slow` para cada una de las dos series de estrés y `--slow --webgl` para un par independiente con contadores de WebGL. Las llamadas se dividen por el número de cuadros. El perfilador y los contadores se excluyen de la comparación de FPS. Consultar los [ensayos completos](stress.json).

**Interpretación.** La séptima versión registró más FPS en siete de ocho pares con CPU limitada. La mediana aumentó un 23,5 % y el intervalo p95 bajó un 9,5 %. Los FPS normales se mantuvieron cerca de 60. Los resultados variaron entre ejecuciones. En particular, los 21,52 FPS de la sexta versión en esta comparación difieren de los 26,31 de la medición histórica. Esta prueba no demuestra que se haya recuperado el rendimiento de la quinta versión en todos los dispositivos ni atribuye toda la caída original a una única causa.

**Verificación.** Pasaron las 25 pruebas de Node y los tres finales en Chrome y Edge. En los dos navegadores se compararon los cuadros del fondo y los árboles con las profundidades anteriores y la nueva capa, en tres posiciones de cámara y dos niveles de brillo. Las imágenes coincidieron en los seis casos y se diferenciaron de la imagen sin ojos. También coincidieron las 68 huellas de texturas del menú. Las pruebas aisladas conservaron 48 registros de sombras sin asignar registros nuevos en 2000 ciclos. Los recorridos acelerados no sustituyen una partida manual completa.

## Octava pasada

Las pistas guiadas son la opción inicial. En pausa se pueden reducir para conservar la exploración libre. Los objetivos siguen la carta y la ventana aunque se examinen en orden inverso. En el bosque se recupera la pista correspondiente tras una carga. En el santuario se distingue la exploración de los espejos del uso del sello.

El ritmo de lectura es manual en ambos modos. Se puede alternar con T sin perder la frase actual. El título de capítulo pasa de 3 a 2,1 segundos y se retira al abandonar el mapa. El panel de decisiones reserva espacio para la explicación más larga y avisa del coste de la magia, de la pérdida de vínculo y del último recuerdo. Si no quedan recuerdos, se puede cancelar antes de usar la magia de exploración. Los archivos de diálogos, recuerdos, decisiones y finales coinciden byte a byte con la entrega anterior.

| Métrica | Séptima | Octava |
|---|---:|---:|
| Pruebas de Node aprobadas | 25 | 32 |
| Complejidad ciclomática máxima | 10 | 10 |
| Funciones por encima de 10 | 0 | 0 |
| Complejidad media | 2,26 | 2,27 |
| Complejidad acumulada | 1190 | 1230 |
| Funciones | 526 | 541 |
| Líneas físicas / con tokens | 2808 / 2442 | 2946 / 2565 |
| Ventanas repetidas de 40 tokens | 0 | 0 |

En Chrome y Edge se verificaron la lectura inmediata, el cambio de pistas, la recarga del bosque en la posición indicada, las dos acciones del muro, el tamaño del panel para los seis recuerdos, la cancelación sin cobro, las colisiones, la composición de los ojos del bosque y los tres desenlaces. La prueba también comprueba que una introducción anterior no se superponga a la elección de magia.

El ZIP web extraído se probó en Chrome sin ventana. La mediana de cuatro recorridos fue de 60.13 FPS en condiciones normales y 25.96 FPS con limitación de CPU 20×. En una ejecución instrumentada se observaron 12 dibujos WebGL por cuadro. Se repitió el ensayo aislado tres veces. Los 48 registros del historial se reutilizaron sin crear otros durante 2000 ciclos. Estas cifras describen la entrega actual. Las condiciones del equipo varían y no se hizo una comparación alternada de rendimiento en esta pasada. Ver los [resultados individuales](gameplay-results.json).

Las rutas automatizadas programan decisiones y aceleran esperas. La percepción de la dificultad y el ritmo queda pendiente de [pruebas con jugadores](prueba-jugadores.md).

## Novena pasada

Se mantuvieron el lienzo de 480 × 270 y los controles, diálogos, costes y reglas de los finales. El trabajo visual combina fondos preparados una vez, animaciones cortas y emisores con límites. La sombra de Teo ahora avanza junto a él en el desenlace correspondiente.

| Medición | Octava | Novena |
|---|---:|---:|
| Menú activo (ms) | 675.60 | 728.75 |
| Recursos al detectar el menú | 28.00 | 30.00 |
| FPS normales | 60.11 | 60.18 |
| Intervalo p95 (ms) | 16.90 | 16.90 |
| FPS con CPU limitada 20× | 22.69 | 22.93 |
| Intervalo p95 con CPU limitada (ms) | 62.25 | 59.60 |
| Dibujos WebGL por cuadro | 12.00 | 12.00 |
| Complejidad ciclomática máxima | 10 | 10 |
| Funciones por encima de 10 | 0 | 0 |
| Complejidad media | 2,27 | 2,33 |
| Complejidad total | 1230 | 1287 |
| Líneas físicas | 2946 | 3318 |
| Pruebas de Node | 32 | 34 |

Se compararon los paquetes extraídos en Chrome local, alternando el orden de las versiones en cuatro pares normales y cuatro con CPU limitada por un factor de 20. Se mantuvo el recorrido de cuatro segundos en el bosque con corrupción 5. Los resultados son medianas. El conteo WebGL utiliza un par independiente instrumentado. Las pruebas de rendimiento no miden los finales ni permiten generalizar a otros equipos. Véanse los [datos originales](visual-results.json).

Para repetir el ensayo desde el proyecto, ejecutar `python tests/performance.py --frames --baseline RUTA_OCTAVA`. Repetir con `--slow` y después con `--slow --webgl`. Ejecutar también `python tests/performance.py` para verificar el historial circular, `node --test`, `python tests/browser.py` en Chrome y Edge y `python tests/package.py`.

Las 34 pruebas de Node y los tres desenlaces en Chrome y Edge pasaron. Se comprobó el movimiento de la chimenea, la retirada de sus efectos, el contraluz, el estado de los iconos y el ancho del texto de la tarjeta final. Los recorridos aceleran diálogos y automatizan decisiones. Después de medir el bosque se ajustó únicamente el texto explicativo del modo de prueba de los finales y se repitieron los recorridos. En el menú se identificaron 70 texturas frente a 69. Se añadieron las llamas y se redibujaron los cuatro fondos y las tres variantes de árbol. El inicio local fue más lento en esta muestra. La diferencia de FPS bajo carga es pequeña frente a la dispersión entre recorridos.

## Décima pasada

Para la demostración, activa el sonido con una tecla en el menú. Habla con Teo y escucha cómo baja la música. Camina por madera, hojas y piedra. En el reproductor independiente compara las pistas 03 y 04. Las tres últimas contienen una frase de cierre activada a los siete segundos para esta muestra.

Pasaron las 37 pruebas de Node, los recorridos de los tres finales y los controles de audio en Chrome y Edge. Se verificó señal en ocho configuraciones mediante Web Audio. Los picos muestreados de las grabaciones quedaron entre 0,095 y 0,188 en una escala de 0 a 1. La prueba mide señal, no calidad percibida. El reproductor abrió las ocho muestras de 10,98 segundos en ambos navegadores a 375 píxeles de ancho.

El máximo ciclomático de src se mantuvo en 10. El promedio pasó de 2,33 a 2,35 entre 553 y 574 funciones. Con audio habilitado, cuatro recorridos en Chrome dieron una mediana de 60,11 FPS y otros cuatro con CPU ralentizada 20 veces dieron 22,89 FPS. La dispersión bajo estrés fue de 16,59 a 27,72 FPS. Son mediciones locales sin comparación pareada. Los [datos individuales](audio-results.json) separan la instrumentación de WebGL y las micropruebas.

Desde la raíz del juego con las dependencias de pruebas instaladas, ejecuta node --test, python tests/package.py, python tests/browser.py y python tests/sound.py. Repite las pruebas de navegador con BROWSER=msedge. Para grabar usa python tests/sound.py --samples muestras. Para medir usa python tests/performance.py --frames --audio y repite con --slow. La opción --webgl instrumenta las llamadas de dibujo.
