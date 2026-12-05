/*
GUIA: CREAR Y EJECUTAR UNA MIGRACION
====================================
Ejecutar los comandos desde la carpeta Clase_45.

Archivos involucrados en este ejemplo:

1. models/Producto.js
   Define el modelo que usa la aplicacion. Para que Sequelize reconozca la
   columna nueva, agregarle imagen_url con tipo DataTypes.STRING(255) y
   allowNull: true. La migracion modifica la base de datos; no actualiza este
   modelo automaticamente.

2. migrations/<timestamp>-incluir-columna-imagen_url.js
   Guarda el cambio de esquema. La funcion up agrega imagen_url a productos;
   down revierte el cambio quitando esa columna.
   En este proyecto ya existe:
   migrations/20260617224532-incluir-columna-imagen_url.js

3. config/config.json
   Indica a sequelize-cli a que base de datos conectarse. Revisar la
   configuracion antes de ejecutar comandos.

Para generar el esqueleto de una migracion NUEVA:
   npx sequelize-cli migration:generate --name incluir-columna-imagen_url
La CLI agrega un timestamp y crea el archivo dentro de migrations/. Luego hay
que escribir las operaciones de up y down. Como este proyecto usa modulos ES
("type": "module"), adaptar el esqueleto CommonJS de sequelize-cli para usar
export async function up(...) y export async function down(...), como en la
migracion existente. No generar otra migracion para repetir la que ya existe.

Para mostrar la migracion existente desde el estado previo al cambio:

1. Usar una base de datos descartable para la demostracion. npm run 02 ejecuta
   sync({ force: true }): elimina y vuelve a crear las tablas de productos y
   categorias, por lo que borra sus datos. Ejecutarlo antes de agregar
   imagen_url al modelo Producto; si el modelo ya tiene esa propiedad, sync()
   podria crear la columna antes de que la migracion intente agregarla.

   Si la migracion ya figura como aplicada, primero revertirla:
   npx sequelize-cli db:migrate:undo --name 20260617224532-incluir-columna-imagen_url.js
   Ese undo quita imagen_url y tambien elimina los datos que hubiera en ella.

   Crear las tablas base (solo si no existen o se quiere reiniciar la base):
   npm run 02

2. Despues de crear las tablas base, agregar imagen_url al modelo
   models/Producto.js y verificar que la migracion tenga las funciones up y
   down. El modelo y la migracion cumplen funciones distintas: actualizar el
   modelo no ejecuta el cambio en la base de datos.

3. Revisar el estado de las migraciones:
   npx sequelize-cli db:migrate:status

4. Aplicar las migraciones pendientes:
   npx sequelize-cli db:migrate --env development

5. Verificar en MySQL:
   DESCRIBE productos;
   Deberia aparecer imagen_url.

Nota: npm run 06 ejecuta este archivo de ejemplo, no sequelize-cli. Para
aplicar migraciones se usa npx sequelize-cli db:migrate.
*/
