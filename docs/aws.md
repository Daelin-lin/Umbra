# Publicación opcional en AWS

```mermaid
flowchart LR
  Equipo -->|ZIP aprobado| A[Amplify Hosting]
  A -->|HTTPS y distribución estática| B[Navegador]
  B <--> L[localStorage por origen]
```

Amplify Hosting permite entregar HTML, módulos, fuente y biblioteca por HTTPS con una carga manual. Evita gestionar un bucket y una distribución por separado. [S3 privado con CloudFront y acceso restringido al origen](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html) daría más control de caché y permisos con más configuración. Sigue siendo una alternativa.

El juego se ejecuta en el cliente. Sin cuentas ni sincronización no hacen falta Cognito, API Gateway, Lambda ni DynamoDB. La narrativa está escrita y no requiere Bedrock. Considerar CloudWatch solo si se necesita observabilidad adicional. El alojamiento recibe solicitudes HTTP y sus metadatos, sin partidas ni decisiones enviadas por la aplicación.

## Coste y autorización

Confirmar el plan aplicable en [precios oficiales](https://aws.amazon.com/amplify/pricing/) antes de activar nada. La tabla consultada muestra Basic a USD 0 al mes con 100 GB de transferencia y un millón de solicitudes, y Pro desde USD 20 al mes. Revisar límites compartidos, modalidad de cuenta, extras e impuestos. No asumir gratuidad. Mil cargas en frío de 1,374 MB decimales equivalen aproximadamente a 1,37 GB sin compresión y unas 30 000 solicitudes, sin contar reintentos. Revisar consumo y alertas con la persona responsable de la cuenta.

## Procedimiento tras autorización

1. Desde la raíz, ejecutar node --test y python tests/package.py. Revisar UMBRA-web.zip. Debe contener index.html en la raíz, src, public y customHttp.yml. No subir el ZIP del proyecto.
2. Usar una identidad temporal con MFA y permisos de publicación limitados a la aplicación y rama de destino. Si no existen, solicitar su creación al responsable autorizado. No incluir credenciales en JavaScript.
3. Seguir la [carga manual de Amplify](https://docs.aws.amazon.com/amplify/latest/userguide/manual-deploys.html). Elegir despliegue sin Git, nombre y rama de demo, seleccionar el ZIP y publicar solo tras revisar los costes. Sin compilación remota ni reglas SPA.
4. Abrir la URL HTTPS en una ventana nueva. Revisar respuestas 200, tipos MIME de JS y WOFF2, consola y [cabeceras personalizadas](https://docs.aws.amazon.com/amplify/latest/userguide/setting-custom-headers.html). La política permite estilos locales e internos de Phaser y bloquea incrustación y scripts externos. Probar partida, cambio de mapa, recarga y finales. El guardado de localhost no viaja al dominio público.
5. Para revertir, volver a publicar el ZIP anterior aprobado en la misma rama. Al terminar revisar recursos y costes. Retirar la demo solo con autorización.

La prueba local aplica los valores de las cabeceras mediante un servidor de pruebas. El patrón de rutas, la CDN, la facturación y la respuesta real de AWS quedan por validar tras desplegar.
