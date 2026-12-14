LIMBUS REACT | Examen Final Transversal
Vicente Durán, Joshua Orellana y Gabriel Pérez · Desarrollo Fullstack II

Usa Node.js 22 o 24 y npm. En Windows abre CMD donde están package.json y src.
1. Primero inicia Spring Boot desde backend con iniciar.cmd y elige la clave local.
2. Aquí ejecuta npm.cmd ci y luego npm.cmd start.
3. Abre http://localhost:3000/tienda y pulsa Gestionar. Usuario admin y la clave del arranque.
4. Para cerrar sesión pulsa Salir. Sin sesión puedes navegar y agregar peluches al carrito.

La base URL es http://localhost:8080/api. Usa localhost en ambas aplicaciones.
Si cambias el host, ajusta REACT_APP_API_URL en .env.local y el origen CORS del backend.
No guardes claves en React. Los precios son demostrativos y no hay pagos ni envíos.
El carrito guarda cantidades en localStorage. El catálogo se consulta por Axios.

En otra terminal de frontend
npm.cmd test -- --watchAll=false --runInBand
npm.cmd run test:coverage
npm.cmd run build

El reporte se genera en coverage/lcov-report/index.html.
Las 8 suites contienen 58 casos. Los mocks permiten ejecutar Jest incluso sin el servidor.
