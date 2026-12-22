# Guardián del Alba · Prueba interna de Android

Esta rama integra el paquete de Capacitor `com.victordiaz.farotormenta`. No usar el proyecto alternativo cuyo identificador termina en .nativo. El producto único `guardian_del_alba` debe ser permanente y no consumible. Solo equipa el conjunto completo en el menú y perfil del dispositivo. El ranking y los gremios conservan el aspecto obtenido jugando. Las piezas individuales se pueden previsualizar.

## Estado inicial

Sin ALBA_URL se conserva el probador. Sin la propiedad Gradle albaCheckout el puente bloquea el inicio de pagos. El servidor rechaza solicitudes sin configuración. Ninguna credencial privada se incluye en el juego. No se han desplegado servicios ni creado productos.

## Preparar la prueba

1. En Play Console registrar el producto con una sola opción de compra permanente, sin alquiler, preventa ni compra múltiple. US$2,99 es una propuesta. La interfaz obtiene el importe localizado de Play. Usar una versión firmada con código de versión disponible en la pista interna.
2. Registrar las cuentas de prueba de licencia en Play y darles acceso a la pista. Instalar desde esa pista con la cuenta correcta. Comprobar que la hoja de Play indica un método de prueba antes de confirmar. La lista de UID en el servidor limita el acceso, pero por sí sola no evita un cargo real.
3. Usar Firebase Auth con Google en el mismo proyecto de la aplicación. Habilitar la API de Android Publisher y la de credenciales IAM. Dar acceso de lectura de pedidos y confirmación al servicio de Play solo para esta app. La identidad de ejecución de Cloud Run necesita permiso para generar tokens de esa cuenta de servicio, consultar usuarios de Firebase y escribir en Firestore. Usar identidad administrada sin archivos de claves. Verificar que los clientes no tengan acceso a playReceipts ni playAccounts.
4. Dentro de billing ejecutar `npm ci` y `npm test`. Desplegar desde esta carpeta con Node 24 en Cloud Run en el proyecto Firebase. Usar un endpoint HTTPS accesible desde la app con validación de Firebase en cada POST. Configurar PLAY_SERVICE_ACCOUNT con el correo de servicio, PLAY_MODE=test y TEST_UIDS con los UID Firebase separados por comas sin espacios. El origen permitido de Capacitor es https://localhost. No registrar cuerpos, cabeceras ni URLs de Google con recibos.
5. Desde la raíz ejecutar `ALBA_URL=https://HOST-DEL-SERVICIO/alba npm run build:android` y `npx cap sync android`. En android generar el AAB con `./gradlew bundleRelease -PalbaCheckout=true` y firmarlo con la configuración de lanzamiento del proyecto. No subir el paquete de prueba a producción.
6. En Ajustes conectar Google. En Perfil → Tienda probar cancelación, compra pendiente, aprobación, restauración tras reinstalación, cambio de cuenta, revocación, fallo de red y reintento. Comparar progreso, coral, materiales, cartas e intentos antes y después. Repetir la misma partida con idéntica semilla y equipamiento. Confirmar en Play que el pedido aprobado queda reconocido y nunca se consume.

## Límites antes de vender

La restauración requiere conexión, la misma cuenta de Play y la misma cuenta vinculada de Faro. Solo se guarda localmente la preferencia de vestir el conjunto. La app consulta compras al iniciar, volver al primer plano, recibir cambios y pulsar Restaurar. Si no hay verificación se muestra el aspecto gratuito. El registro de Firestore usa una huella del token y nunca concede acceso por sí solo. Si el recibo desaparece del inventario, la app retira el aspecto al sincronizar aunque el registro histórico no haya cambiado.

Para reconciliar sin abrir el juego, conectar las notificaciones de desarrollador de Play para compras únicas y anulaciones a Pub/Sub. Configurar entrega push con envoltorio JSON a /play-notify, token OIDC de una cuenta exclusiva indicada en PUSH_EMAIL y audiencia exacta PUSH_AUDIENCE. Activar reintentos y cola de mensajes fallidos. El servidor consulta de nuevo a Google antes de actualizar un recibo. Probar avisos duplicados, reembolso y cierre del proceso durante el pago en la pista interna. Revisar retención y eliminación de los registros de compra, aviso de privacidad, límites de solicitudes y alertas. Probar con teléfonos reales. Reservar PLAY_MODE=live para un lanzamiento aprobado y separar el servicio de pruebas. No se ha habilitado este modo.
