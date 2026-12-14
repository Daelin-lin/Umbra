# 001 · UMBRA web
## Referencia antes de intervenir
ZIP modular con 25 módulos ES, Phaser 3.90, fuente local, arte procedural, audio sintetizado y manifest de reemplazos. HTML independiente con recursos incrustados, separado del proyecto. Se usa el ZIP como fuente editable. Chrome carga lienzo 480×270 y Enter abre Slots. Al forzar Home.goto a Forest, la ranura contiene Home, capítulo 2 y posición (240,226). No hay suite original.

## Aclaraciones
Se conserva la campaña lineal con tres resultados. Probar finales sigue registrando vistos. Se mantiene el guardado local por origen. El alojamiento se prepara sin publicar.

## Historias, requisitos y aceptación
- P1 R1. Como jugador quiero que mis decisiones cuenten una vez. Hoy DECISIONS modifica GameState y puede refrescar varias veces por elección. Consolidar en una notificación, rechazar IDs desconocidos y conservar eventos de corrupción. Probar repetición, recuerdos, pistas 2/3, vínculo 3/4 y corrupción 4/5. Validar conexiones por BFS y dar testigos con costes para los tres finales.
- P1 R2. Quiero continuar en el destino. Hoy SaveSystem toma siempre las coordenadas del mundo activo. Capturar solo en la misma escena, comprobar estructura y conservar claves de tres ranuras. Verificar transición, recarga, cuota, JSON inválido y aislamiento. Un dato inválido no debe bloquear el menú.
- P2 R3. Quiero explorar y volver a jugar con teclado. Hoy WorldScene repite búsquedas y Forest conserva indicadores entre visitas. Unificar selección por radio, reiniciar indicadores y validar inicio por URL. Probar borde del radio, escena desconocida, lienzo, menú y reinicio.
- P2 R4. Como equipo queremos servir la demo por HTTPS. Hoy solo hay archivos locales. Preparar ZIP de lista permitida para Amplify con cabeceras y guía de costes. Comprobar raíz, recursos y exclusión de fuentes privadas de trabajo. Verificación remota pendiente de permiso.
## R5 · Segunda pasada
Conservar cuadros de personajes, prioridad izquierda/derecha/arriba/abajo, sonido, estados y ranuras. Reducir líneas físicas de src, suma y máximo de complejidad frente a la primera entrega. Aceptar solo con pruebas de lógica y navegador aprobadas.
## R6 · Tercera pasada
Partir de 18 funciones por encima de 10. Eliminar ramas y trabajo repetido, mantener las reglas, las texturas generadas, el audio y el orden de interacción. Objetivo de aceptación de máximo 10 en cada función, sin cambios en datos. Verificar Node, navegadores y equivalencia de texturas.

## R7 · Cuarta pasada
Reducir líneas físicas y líneas con tokens respecto a R6. Mantener máximo 10 y no introducir bloques repetidos de 40 tokens. Conservar el contenido, las transiciones, la interfaz y las pruebas. No usar minificación ni trasladar código fuera de src.

## R8 · Rendimiento
Reducir trabajo por cuadro y objetos temporales sin alterar el arte, la interacción ni los retrasos de las sombras. Máximo ciclomático 10.

## R9 · Arranque y FPS
Reducir la espera inicial y el coste por cuadro sin cambiar resolución, efectos ni controles. Máximo 10.

## R10 · Estrés
Mejorar FPS bajo carga manteniendo contenido, efectos, resolución, reglas y complejidad máxima 10.

## R11 · Jugabilidad
Mostrar objetivos según el progreso, permitir exploración con menos pistas y lectura inmediata, indicar acciones simultáneas y consecuencias de magia. Conservar reglas, historia, finales y guardados. Máximo 10.

## R12 · Dirección visual
Mejorar iluminación, movimiento, partículas y atmósfera de mapas y finales con pixel art a 480 × 270. Preservar reglas, controles y recursos externos. Complejidad máxima 10.

## R13 · Sonido
Música original por escena y desenlace, respuesta a la corrupción, ambiente y pasos, diálogo legible, silencio general y control musical independiente. Conservar los once efectos, reglas, partidas y complejidad máxima 10.
## R14 · Nira más visible. Cuatro vistas, cinco marcas, pies en la misma línea y colisión de 8 × 5. Conservar hojas externas.
R15 · Aumentar la altura visible de Nira junto a Teo conservando el paso entre cama y diario.
R16 · Conservar tamaño de Nira y sus dobles, unificar a Teo acostado y de pie, mantener apoyo de los pies y cuatro vistas sin modificar las colisiones ni partidas.
