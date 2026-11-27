Frontend React con CRUD y Axios.

1. Inicia primero Spring Boot en ../backend con .\mvnw.cmd spring-boot:run.
2. Desde esta carpeta ejecuta npm.cmd ci y luego npm.cmd start.
3. Abre http://localhost:3000/tienda y pulsa Gestionar.

La API corre en http://localhost:8080/api.
Para cambiarla, copia .env.example a .env.local, edita REACT_APP_API_URL y reinicia npm start.

Pruebas: npm.cmd run test:ci
Build: npm.cmd run build

Consulta README.md y las guías en la carpeta superior.
