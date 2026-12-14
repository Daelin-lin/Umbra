# Del teclado al desenlace

El navegador descarga index.html, la fuente, Phaser y src/main.js. start espera la fuente y crea Phaser.Game con Arcade, píxeles redondeados y escala FIT a partir de 480 × 270. Las escenas son clases de Phaser. Los sistemas de reglas son objetos de JavaScript compartidos.

```mermaid
flowchart LR
  Boot --> Menu --> Slots --> Home --> Forest --> Sanctuary --> Ending
  Ending --> Menu
  Menu -->|probar| Ending
  Slots -->|cargar| Mundo[Mapa guardado]
  UI <--> Mundo
  Mundo --> DecisionSystem --> GameState
  MemorySystem <--> GameState
  GameState --> RouteSystem --> Ending
  GameState <--> SaveSystem <--> localStorage
```

## Seguir una partida en src

1. scenes/BootScene.js carga public/assets/manifest.json. finish genera el arte del menú y la interfaz. prepareWorld crea los recursos restantes una sola vez, al abrir directamente una escena, tras 50 ms de menú o al salir antes de ese plazo. Activa RouteSystem.watch y lanza UIScene en paralelo. MenuScene ofrece nueva partida, carga y pruebas. SlotsScene.act inicializa la ranura o recupera su mapa.
2. scenes/WorldScene.js comparte jugador, colisiones y controles. Un único collider enfrenta al jugador con el grupo estático de paredes. Hay un solo cuerpo móvil y se desactiva el árbol de búsqueda dinámico. Si se añaden más cuerpos móviles, conviene volver a medir este ajuste. updateInteract llama a nearest. E activa useInteract. En HomeScene, letter y window registran home_letter y home_window. door comprueba ambas decisiones y llama a goto('Forest'). El autoguardado conserva el destino con posición nula hasta que el nuevo mapa tiene jugador.
3. ForestScene.encounter permite preguntar por el precio. systems/DecisionSystem.js busca forest_ask_price en data/decisions.js, evita repetirla y pasa sus efectos a state/GameState.js. applyEffects suma una pista y emite change. RouteSystem.watch solo emite routeChanged al cambiar la tendencia. UIScene actualiza el HUD. AtmosphereSystem y EntitySystem reflejan la corrupción.
4. Q llama a WorldScene.castMagic. Tras el pacto, junto a una barrera, se elige un recuerdo si queda alguno. Cancelar evita el coste. El hechizo suma corrupción y MemorySystem.lose aplica la penalización del recuerdo. El objetivo ejecuta onCast y se autoguarda. El diario usa data/memories.js. Los textos principales están en data/dialogues.js y parte de las respuestas sigue en las escenas.
5. SanctuaryScene.openSeal abre el paso. En finale la corrupción 5 adelanta el final malo. Tres pistas revelan la verdad y habilitan romper el pacto. Después del ritual y el ancla, RouteSystem.resolve evalúa corrupción, vínculo y banderas. finish registra el final y EndingScene usa data/endings.js. El menú de pruebas usa TEST_PRESETS y el mismo clasificador.

## Algoritmos y límites

| Operación | Tiempo | Espacio adicional |
|---|---|---|
| Reglas ordenadas de tendencia y final | O(1) | O(1) |
| Registro de una decisión de efectos acotados | O(1) promedio, sin observadores | O(D) para D decisiones acumuladas |
| Objetivo más próximo con distancia al cuadrado | O(N) objetos | O(1) |
| Filtrar o restaurar entre M recuerdos | O(M) | O(M) |
| Instantánea JSON de tamaño S | O(S) | O(S) |
| BFS de pruebas con V escenas y E enlaces | O(V+E) tras leer el código | O(V) para visitados y cola |

El grafo representa transiciones de escenas. Las banderas y contadores forman el estado extendido. BFS lee destinos literales de goto y scene.start desde Home. Omite inicios dinámicos, UI paralela y condiciones. La prueba de navegador aporta tres recorridos posibles. No demuestra todas las combinaciones. Para añadir otra decisión, definir su ID y efectos en data/decisions.js, conectarla en la escena y probar repetición y efecto. Un mundo nuevo también requiere registrarlo en main.js, WORLDS, CHAPTERS y revisar dimensiones y transiciones.

La comunicación con AWS consiste en solicitudes HTTPS de recursos. Ninguna función de guardado hace peticiones de red.

## Puntos de mantenimiento de la tercera entrega

- Para cambiar una recompensa de Teo, revisar data/decisions.js y HomeScene.applyBondChoice. Los temas de talkTeo enlazan cada ID con su diálogo.
- Para cambiar el coste de magia, revisar WorldScene.payForMagic. Lo usan castMagic y SanctuaryScene.ritual. La entrega de todos los recuerdos sigue siendo una decisión distinta. finale comprueba la corrupción antes y después del ritual y delega el ancla en chooseAnchor.
- Para cambiar la navegación, revisar UIScene.bindMenuKeys, nextEnabled y pauseOptions. Para las escenas finales, EndingScene.actor crea el personaje, fx coordina los efectos y finalCard decide si volver al menú o cargar una partida.
- El análisis de controles se apoya en WorldScene.inputBlocked. ForestScene vuelve a comprobarlo en sceneUpdate antes de activar el encuentro o la salida porque una interacción del mismo cuadro puede bloquear el desplazamiento.

## Orden de dibujo del bosque

ForestScene crea los árboles con profundidad entre 190 y 198 y agrupa los ojos en la capa 199. AtmosphereSystem aplica el brillo a esa lista en una transición conjunta. Si se cambia la separación entre árboles, el tamaño de sus copas o la profundidad de otro objeto cercano, ejecutar `python tests/browser.py` para verificar que la composición sigue siendo equivalente.

## Pistas, lectura y magia

Cada mapa calcula su objetivo en updateGoal según las decisiones o banderas actuales. El mapa debe actualizarlo al entrar y después de cada acción que cambie la meta. UIScene.hint conserva las dos versiones del aviso para poder alternarlas en pausa. La preferencia de lectura y la de pistas viven en la interfaz y no alteran el formato de las partidas.

La introducción usa un título de 2100 ms. La interfaz sigue viva al reiniciar un mapa, así que el título escucha el cierre de la escena y cancela la introducción anterior. La tecla T revela el texto sin resolver la promesa que espera el avance del jugador.

WorldScene.chooseMemory comparte la presentación del sacrificio con el ritual. selectPayment devuelve el recuerdo elegido, null si se confirma el uso sin recuerdos o undefined si se cancela. payForMagic sigue siendo el único punto de cobro de los hechizos. SanctuaryScene.ritualOptions consulta la definición de final_give para mostrar el coste adicional de entregar todos los recuerdos. Si cambian las reglas, actualizar los avisos y comprobar ambos caminos con pocos recuerdos.

## Iluminación y movimiento

El módulo art/Scenery.js dibuja detalles de los fondos generados con semillas fijas. FOREST_TREES comparte posiciones entre las sombras del suelo y los árboles de ForestScene. Los archivos externos del manifiesto tienen prioridad sobre el dibujo de cada fondo.

El módulo art/Firelight.js construye una hoja de ocho cuadros a 9 FPS. HomeScene y EndingScene reutilizan la animación. Si la casa procede de una imagen externa se omite el fuego situado en las coordenadas del fondo original. El emisor de la chimenea admite hasta ocho brasas y el del santuario hasta diez chispas. EndingScene guarda sus efectos en tab para destruirlos antes de pasar a la siguiente imagen.

AtmosphereSystem regula el contraluz según la corrupción. WorldScene lo mueve con Nira usando la misma actualización que su sombra. El recorrido de tests/browser.py comprueba el fuego, los límites de emisión, la limpieza de la escena y los seis recuerdos de cada final.

## Música y ambiente

En src/systems/Score.js, cada tema contiene cuatro bajos y 32 corcheas. El cero indica silencio. measure genera las notas de cada pulso según el nivel de atmósfera. La segunda vuelta incorpora una respuesta grave. CODAS contiene la frase de cada tarjeta final.

AudioSystem.js usa el reloj de Web Audio para programar el siguiente pulso. setScene cambia la partitura y atenúa las voces anteriores. setLevel incorpora la tensión sin reiniciar la frase. UIScene reduce la ganancia musical al 48 % durante el diálogo. Los pasos se activan al desplazarse 16 píxeles desde el último paso. El ruido de ambiente comparte un búfer de tres segundos. Al destruir el juego se retiran los eventos, se cancela el temporizador y se cierra el contexto.
