# UMBRA
- Usa Spec Kit en .specify y specs/001-umbra-web. Documenta comportamiento, aceptación, plan y tareas antes de tocar lógica. Actualiza evidencias al cerrar.
- Preserva historia, controles, reglas y partidas. Pide autorización antes de migrar, cambiar arquitectura sustancialmente o retirar funciones.
- Prefiere módulos ES claros y cambios locales. Busca por símbolo en src. Excluye bibliotecas, cachés y binarios. Carga solo la skill pertinente.
- Ejecuta node --test. Para escenas, carga o guardado añade tests/browser.py. Antes de publicar valida tests/package.py y docs/aws.md.
- No incluyas secretos ni publiques la raíz del proyecto. Requiere autorización para servicios, costos, despliegues, commits y pushes.
