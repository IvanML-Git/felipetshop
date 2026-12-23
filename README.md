# FeliPet Shop

## Iniciar la tienda y el panel

1. Asegurate de que el servicio **MongoDB** esté iniciado en Windows.
2. Hacé doble clic en `iniciar.bat`, o abrí una terminal en esta carpeta y ejecutá `npm start`.
3. Abrí `http://127.0.0.1:3000` para la tienda o `http://127.0.0.1:3000/admin.html` para administrar el catálogo.
4. El usuario inicial es `admin`. La contraseña está en el archivo `.env`.

En el primer inicio, el servidor crea la base `felipetshop` y copia allí `data/productos.json` y `data/categorias.json`. Los cambios posteriores se guardan en MongoDB y se ven desde la tienda al actualizarla. El carrito sigue guardándose en el navegador de cada cliente.

El panel permite agregar, editar y eliminar productos, cargar imágenes y agregar categorías. También conserva la opción de descargar respaldos JSON.

## Acceso desde internet

Esta configuración se ejecuta en esta computadora y escucha solo en `127.0.0.1`. Para que clientes de internet vean cambios de inmediato, el servidor Node y MongoDB deben quedar publicados en un hosting con acceso permanente, junto con el sitio; el navegador del administrador por sí solo no puede actualizar una página estática alojada en otro lugar. Para publicar, configurá `HOST`, `MONGODB_URI`, credenciales seguras y HTTPS en el entorno del hosting.