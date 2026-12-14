# API de Limbus · Fullstack II

Usa JDK 21 con JAVA_HOME y conexión para la primera descarga de Maven. Abre CMD en la carpeta que contiene pom.xml. Ejecuta `iniciar.cmd`. Elige una contraseña temporal de 12 a 72 caracteres ASCII visibles sin espacios. No se muestra al escribir. En la tienda entra a Gestionar con **admin** y esa misma clave. Cada arranque admite una clave nueva. El usuario está en memoria y los productos permanecen en disco.

Alternativa en CMD, sin el asistente y fuera de la grabación, reemplaza el ejemplo antes de ejecutar.

```bat
set "LIMBUS_ADMIN_PASSWORD=CAMBIA_ESTO_POR_UNA_CLAVE_PROPIA"
mvnw.cmd spring-boot:run
```

En macOS o Linux con Bash usa `chmod +x mvnw`, luego `read -rs LIMBUS_ADMIN_PASSWORD`, escribe la clave, presiona Enter y ejecuta `export LIMBUS_ADMIN_PASSWORD` y `./mvnw spring-boot:run`. No publiques la clave. El servidor solo escucha en la interfaz local.

- GET http://localhost:8080/api/products lista productos. GET /api/products/{id} devuelve uno. La raíz / no tiene una vista.
- GET /api/session devuelve admin y csrf. Con la misma cookie, POST /api/login recibe username y password de formulario. Pide otro token tras el ingreso. POST /api/logout invalida la sesión.
- POST /api/products crea un producto. PUT y DELETE /api/products/{id} modifican o eliminan. Las escrituras exigen ADMIN y el encabezado X-CSRF-TOKEN. React los gestiona con la sesión y Axios.
- Ejemplo de JSON válido para crear o editar un producto
```json
{"name":"Faust EFT","price":19990,"image":"/assets/plushies/faust.webp"}
```
- Ejecuta `mvnw.cmd test` para los 11 casos con SQLite en memoria. No requieren definir una clave real.
- La ejecución normal crea limbus.db en la carpeta de arranque. Si la tabla está vacía, se cargan tres productos al iniciar salvo que SEED_DEMO=false. Para revisar el CRUD en DB Browser for SQLite abre el archivo y repite la consulta tras cada acción, sin editar la base.
```sql
SELECT id, name, price FROM products WHERE name = 'Faust EFT';
```
