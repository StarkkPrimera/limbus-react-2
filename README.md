# Limbus Company · Guía de personajes y tienda de peluches

**Examen Final Transversal · Desarrollo Fullstack II · Duoc UC**

**Integrantes** — Vicente Durán, Joshua Orellana y Gabriel Pérez.

La aplicación permite consultar personajes, guardar favoritos y calcular el total de un carrito de peluches en pesos chilenos. El catálogo es público. Para crear, editar o eliminar productos se requiere una sesión de administrador.

Los productos se guardan en SQLite. El navegador conserva las cantidades del carrito y los favoritos en `localStorage`. El formulario de contacto simula la validación de una sugerencia. Los precios son de demostración y la aplicación no procesa compras reales.

## Ejecución local en Windows

Se necesita JDK 21 con `JAVA_HOME` configurado, Node.js 22 o 24, npm y conexión a internet para descargar las dependencias. El proyecto incluye Maven Wrapper.

Clona el repositorio desde CMD y abre la carpeta en VS Code.

```bat
git clone https://github.com/StarkkPrimera/limbus-react-2.git
cd limbus-react-2
code .
```

Si descargaste el ZIP, extráelo y abre la carpeta que contiene **backend** y **frontend**. Las dos terminales siguientes parten de esa carpeta. Usa el perfil **Símbolo del sistema (CMD)** en VS Code.

### 1. Iniciar la API

```bat
cd backend
iniciar.cmd
```

Elige una contraseña temporal de 12 a 72 caracteres ASCII visibles sin espacios. El campo oculta lo que escribes. El usuario es `admin` y la contraseña se define en cada arranque. No se necesita una clave compartida en el repositorio.

Espera a que aparezca `Started LimbusApiApplication`. Abre [el catálogo en JSON](http://localhost:8080/api/products). La raíz del puerto 8080 no tiene una página de inicio. Deja esta terminal abierta.

### 2. Iniciar React en otra terminal

```bat
cd frontend
npm.cmd ci
npm.cmd start
```

Abre [la tienda](http://localhost:3000/tienda). En los siguientes arranques basta con ejecutar `npm.cmd start` desde `frontend` mientras las dependencias sigan instaladas y no hayan cambiado. Usa `localhost` en ambos servicios.

### 3. Comprobar el acceso y el CRUD

1. Sin sesión, abre [Crear producto](http://localhost:3000/gestion/productos/nuevo). La aplicación debe llevarte al inicio de sesión.
2. Ingresa con `admin` y la contraseña elegida al iniciar Spring Boot.
3. Crea **Faust EFT** con precio `19990` e imagen `/assets/plushies/faust.webp`.
4. Comprueba que aparece en la tienda. Edita el precio a `20990` y recarga la página.
5. Elimina el producto de prueba y confirma la operación.
6. Pulsa **Salir** e intenta volver a [Gestionar productos](http://localhost:3000/gestion/productos).

Para observar las solicitudes, abre **F12 → Network → Fetch/XHR** y filtra por `products`. Para verificar los cambios en disco, abre `backend/limbus.db` con DB Browser for SQLite y repite la consulta después de crear, editar y eliminar.

```sql
SELECT id, name, price FROM products WHERE name = 'Faust EFT';
```

El identificador se conserva al editar. Después de eliminar el producto, la consulta debe devolver cero filas.

## Pruebas y compilación

Desde `frontend`, ejecuta el comando que corresponda.

| Comando | Acción |
|---|---|
| `npm.cmd test -- --watchAll=false --runInBand` | Ejecutar todas las pruebas de Jest una vez |
| `npm.cmd run test:ci -- Cart.test.jsx` | Probar el carrito |
| `npm.cmd run test:ci -- Login.test.jsx` | Probar el inicio de sesión y las rutas privadas |
| `npm.cmd run test:coverage` | Generar el informe en `coverage/lcov-report/index.html` |
| `npm.cmd run build` | Compilar React para producción |

Desde `backend`, ejecuta `mvnw.cmd test` para las pruebas Java o `mvnw.cmd package` para probar y generar el JAR. Las pruebas usan SQLite en memoria y no alteran el catálogo local.

En la verificación local de la versión de examen pasaron **58 casos de Jest en 8 suites** y **11 pruebas de Spring Boot**. Jest combina pruebas unitarias y de integración de la interfaz. Los servicios simulados permiten ejecutar estas pruebas sin levantar la API.

## Organización del código

| Ruta | Responsabilidad |
|---|---|
| `frontend/src/app/routes.js` | Navegación con React Router y rutas privadas |
| `frontend/src/components/products/` | Grilla adaptable y tarjetas con React-Bootstrap |
| `frontend/src/context/` | Estado compartido del catálogo, carrito y sesión |
| `frontend/src/services/` | Cliente Axios, interceptores, sesión y operaciones REST |
| `frontend/src/pages/products/` | Listado administrativo y formulario de creación y edición |
| `backend/src/main/java/cl/duoc/limbus/product/` | Controlador, servicio, repositorio, entidad JPA con Lombok y validación |
| `backend/src/main/java/cl/duoc/limbus/config/` | Spring Security, CORS, sesión, errores y carga inicial |
| `backend/src/main/resources/application.properties` | Puerto, conexión SQLite y opciones de la sesión |

Spring Security valida la contraseña mediante BCrypt y exige el rol `ADMIN` para las escrituras. La sesión se mantiene en el servidor. El navegador envía una cookie HttpOnly y Axios incluye un token CSRF en las operaciones de escritura.

Consulta las [instrucciones del backend](backend/README.md) para otros sistemas operativos y la [configuración del frontend](frontend/README.txt) para cambiar la dirección de la API.

## Evolución del proyecto

- [Primer prototipo y entrega React](https://github.com/StarkkPrimera/Limbus-React). A partir del ejercicio de migración de Wuwa y la estructura vista en clase adaptamos la guía de personajes, la tienda y el carrito a Limbus Company.
- [Avance con Spring Boot y SQLite](https://github.com/StarkkPrimera/limbus-react-2/tree/d9d0ba887857c4e68cedd6d39e955e87038fadef). El commit `d9d0ba8` incorporó el CRUD y la persistencia.
- [Pull request #1 del examen](https://github.com/StarkkPrimera/limbus-react-2/pull/1). La rama `examen-final` incorporó la seguridad del backend y el acceso desde React. Los commits `971011a` y `4bef965` se integraron en `main` mediante `00dc23d`.
