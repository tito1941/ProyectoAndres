# Inventario de endpoints — API Citas Flask

Este inventario se mantiene desde el **Día 1**. Las rutas se han contrastado con el código publicado y con Swagger en ejecución. La capa de servicios ya tiene funciones para las 10 operaciones; las pruebas autenticadas de cada una siguen pendientes.

## Ejecución del backend y Swagger

- El README del backend recomienda `docker-compose up --build`; el servicio `nginx` publica el puerto del host `5001` y reenvía al servicio Flask en el puerto `5001`.
- El README anuncia Swagger en **http://localhost:5001/apidocs/**. La aplicación configura la UI en `/apidocs/` y la especificación en `/apispec_1.json`.
- Para ejecución local sin Docker, el README indica instalar `requirements.txt`, configurar MongoDB e iniciar `python application.py`. Esa ruta de ejecución no fija host ni puerto en el código de entrada; la URL alcanzable en ese modo queda **pendiente de verificar en ejecución**.
- Swagger se comprobó en ejecución: `GET http://localhost:5001/apidocs/` y `GET http://localhost:5001/apispec_1.json` respondieron `200`. La especificación en vivo contiene las 10 operaciones de este inventario.
- `GET http://localhost:5001/date/getByUser` sin cabecera de autorización respondió `401` con `{"msg":"Missing Authorization Header"}`. Esto confirma en vivo que el endpoint está protegido; todavía no se ha probado una respuesta autenticada con datos.
- El preflight CORS para `Authorization` respondió `200` e incluyó `Access-Control-Allow-Headers: authorization`. La prueba desde el formulario con un usuario de prueba inexistente alcanzó `POST /login` y mostró el `401` JSON `{"error":"Credenciales incorrectas"}` del backend.
- El navegador obtiene la URL base de `VITE_API_BASE_URL`. Para el backend local, copia `.env.example` a `.env`; el `.env` local está excluido de Git.

## Seguridad y lectura del inventario

- Los cuatro blueprints se registran sin `url_prefix`; las rutas de la tabla son las rutas completas.
- Se considera que una operación requiere JWT cuando su función tiene `@jwt_required()`. Según el código, `/login` y `/register` son públicas; el resto requieren JWT.
- Hay una discrepancia documental confirmada: Swagger hereda `Bearer` como requisito global para las 10 operaciones, pero el código de `/login` y `/register` no tiene `@jwt_required()`. La capa de servicios sigue el requisito de ejecución del código: login y registro públicos; las demás llamadas envían JWT.
- El backend produce JWT con `access_token`. El cliente lo envía en la cabecera `Authorization: Bearer <token>`, tal como define Swagger/JWT. El token se mantiene solo en memoria; no se guarda en `localStorage`, `sessionStorage` ni en archivos.
- Los campos de fecha usan los formatos literales DD/MM/YYYY y DD/MM/YYYY HH:00:00 indicados en las rutas. No se han inferido parámetros de consulta; las operaciones que reciben datos los leen de un cuerpo JSON.
- En las respuestas de citas, el backend transforma `day` y `hour` en `date` y omite `_id`. Como el código devuelve otros campos almacenados y no los elimina todos, podrían aparecer campos adicionales como `cancel`; el esquema Swagger documenta solo los campos listados en la tabla.

## Endpoints

| Estado de integración | Método y ruta | Propósito | Parámetros | Body JSON | Respuesta esperada | JWT | Fuente |
|---|---|---|---|---|---|---|---|
| Implementado | `POST /login` | Iniciar sesión y obtener token | Ninguno | Requeridos: `username`, `password` (string) | `200`: `{ access_token }`; `401`: `{ error }`; código también devuelve `400` si falta JSON | No en el código | [auth/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/auth/routes.py) |
| Implementado | `POST /register` | Registrar usuario | Ninguno | Requeridos: `username`, `password` (string). Opcionales: `name`, `lastname`, `email`, `phone` (string), `date` (string DD/MM/YYYY) | `201`: `{ msg }`; errores `400` (JSON/fecha), `409` (username duplicado), `422` (faltan campos) | No en el código | [auth/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/auth/routes.py) |
| Implementado | `POST /centers` | Crear centro médico | Ninguno | Requeridos: `name`, `address` (string). Opcional: `phone` (string) | `201`: `{ msg }`; `400` (JSON), `409` (nombre existente), `422` (campos requeridos) | Sí | [centros/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/centros/routes.py) |
| Implementado | `GET /centers` | Obtener todos los centros | Ninguno | No aplica | `200`: array de objetos con `name`, `address` y `phone` cuando exista | Sí | [centros/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/centros/routes.py) |
| Implementado | `GET /profile` | Obtener perfil del usuario autenticado | Ninguno | No aplica | `200`: objeto con `username`, `name`, `lastname`, `email`, `phone`, `date`; `404`: `{ error }` si no existe | Sí | [usuarios/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/usuarios/routes.py) |
| Implementado | `POST /date/create` | Reservar una cita | Ninguno | Requeridos: `center` (string), `date` (string DD/MM/YYYY HH:00:00) | `201`: `{ msg }`; `400` (JSON, fecha o centro), `409` (franja ocupada), `422` (campos requeridos) | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| Implementado | `POST /date/getByDay` | Consultar citas de un día | Ninguno | Requerido: `day` (string DD/MM/YYYY) | `200`: array de citas con `username`, `date`, `center`; `400`: JSON/fecha ausente o inválida | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| Implementado | `GET /date/getByUser` | Consultar citas activas del usuario autenticado | Ninguno | No aplica | `200`: array de citas con `username`, `date`, `center`, `created_at` | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| Implementado | `POST /date/delete` | Cancelar una cita propia | Ninguno | Requeridos: `date` (DD/MM/YYYY HH:00:00), `center` (string) | `200`: `{ msg }`; `400` (JSON/fecha), `401` (no es del usuario), `404` (no encontrada; según implementación), `422` (campos requeridos) | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| Implementado | `GET /dates` | Obtener todas las citas activas | Ninguno | No aplica | `200`: array de citas con `username`, `date`, `center`, `created_at` | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |

## Seguimiento de cobertura

Marca los estados de integración y prueba por separado:

- **Pendiente**: aún no integrado.
- **Implementado**: integrado en la interfaz/servicio.
- **Probado**: petición real verificada y resultado contrastado con Swagger.

| Endpoint | Implementado | Probado | Resultado de la prueba real |
|---|---:|---:|---|
| `POST /login` | [x] | [x] | Probado desde el navegador: credenciales de prueba no válidas devuelven el `401` esperado; éxito con cuenta válida pendiente |
| `POST /register` | [x] | [ ] | Pendiente de probar; crea datos en el backend |
| `POST /centers` | [x] | [ ] | Pendiente de probar; crea datos en el backend |
| `GET /centers` | [x] | [ ] | Pendiente de probar con JWT |
| `GET /profile` | [x] | [ ] | La vista lo prueba después de un login válido |
| `POST /date/create` | [x] | [ ] | Pendiente de probar; reserva datos en el backend |
| `POST /date/getByDay` | [x] | [ ] | Pendiente de probar con JWT |
| `GET /date/getByUser` | [x] | [x] | Confirmado en vivo: sin JWT devuelve `401 Missing Authorization Header`; éxito autenticado pendiente |
| `POST /date/delete` | [x] | [ ] | Pendiente de probar; modifica una cita en el backend |
| `GET /dates` | [x] | [ ] | Pendiente de probar con JWT |

## Cliente HTTP y comprobación manual

1. Confirma que el backend y MongoDB están disponibles y que Swagger abre en `http://localhost:5001/apidocs/`.
2. Desde la raíz del frontend, crea la configuración local si aún no existe: `Copy-Item .env.example .env` (PowerShell).
3. Comprueba que `.env` contiene `VITE_API_BASE_URL=http://localhost:5001`. El archivo no se versiona; `.env.example` solo contiene esta URL local, no credenciales.
4. Arranca Vite con `npm run dev` y abre la URL que muestra la terminal.
5. En el acceso de CitasApp, inicia sesión con una cuenta existente. El formulario llama `POST /login` con `{ "username": "...", "password": "..." }`, toma `access_token` en memoria y después consulta `GET /profile`, `GET /date/getByUser` y `GET /centers` con `Authorization: Bearer <token>`.
6. El panel muestra el perfil, las citas reales de esa cuenta y los centros que devuelve el backend. La contraseña se borra al enviar el formulario; «Salir» elimina el token de memoria. No se guarda ninguno de los dos en el navegador.
7. Si no tienes cuenta, usa «Crear cuenta» en la propia página. Envía los campos del formulario a `POST /register`; al completarse, vuelve al acceso para iniciar sesión. No se crean datos de prueba automáticamente.
8. En «Pedir una cita», elige centro, fecha y hora en punto. La acción llama `POST /date/create` y vuelve a leer las citas del usuario. La cancelación pide confirmación y después llama `POST /date/delete`. Son acciones reales sobre la cuenta y el backend.

El cliente central maneja errores de red, estados HTTP no satisfactorios, JSON inválido, texto y cuerpos vacíos. Un `401` con credenciales inválidas confirma el manejo de errores, pero el éxito del flujo autenticado de perfil y citas requiere probarlo con una cuenta válida. Las operaciones de reserva y cancelación deben probarse solo si se acepta modificar datos reales.

## Fuentes consultadas

- [README del backend](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/readme.md): instrucciones y URL Swagger anunciada.
- [application.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/application.py): punto de entrada local.
- [app/__init__.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/__init__.py): configuración Swagger y registro de blueprints.
- [docker-compose.yml](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/docker-compose.yml), [Dockerfile](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/Dockerfile) y [nginx.conf](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/nginx.conf): puertos y proxy de la ejecución Docker.
- Rutas: [auth](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/auth/routes.py), [centros](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/centros/routes.py), [citas](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) y [usuarios](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/usuarios/routes.py).
- [Swagger en ejecución](http://localhost:5001/apidocs/) y [especificación en ejecución](http://localhost:5001/apispec_1.json): comprobación local del contrato publicado.
