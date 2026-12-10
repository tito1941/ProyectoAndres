# Inventario de endpoints — API Citas Flask

Este inventario se mantiene desde el **Día 1**. Las rutas se han contrastado con el código publicado y con Swagger en ejecución. En el Día 4 se han auditado las 10 operaciones: todas tienen servicio HTTP, 7 están disponibles desde la interfaz de paciente y 3 se mantienen deliberadamente fuera de ella por falta de permisos/roles adecuados. Las pruebas satisfactorias con una cuenta autenticada siguen pendientes.

## Ejecución del backend y Swagger

- El README del backend recomienda `docker-compose up --build`; el servicio `nginx` publica el puerto del host `5001` y reenvía al servicio Flask en el puerto `5001`.
- El README anuncia Swagger en **http://localhost:5001/apidocs/**. La aplicación configura la UI en `/apidocs/` y la especificación en `/apispec_1.json`.
- Para ejecución local sin Docker, el README indica instalar `requirements.txt`, configurar MongoDB e iniciar `python application.py`. Esa ruta de ejecución no fija host ni puerto en el código de entrada; la URL alcanzable en ese modo queda **pendiente de verificar en ejecución**.
- Swagger se comprobó en ejecución: `GET http://localhost:5001/apidocs/` y `GET http://localhost:5001/apispec_1.json` respondieron `200`. La especificación en vivo contiene las 10 operaciones de este inventario.
- Recuento contrastado con la especificación viva el 10/12/2026: 10 rutas/métodos únicos; no se encontraron operaciones adicionales ni métodos PUT/PATCH/DELETE.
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

| Estado en Día 4 | Método y ruta | Propósito | Parámetros | Body JSON | Respuesta esperada | JWT | Fuente |
|---|---|---|---|---|---|---|---|
| Implementado en interfaz | `POST /login` | Iniciar sesión y obtener token | Ninguno | Requeridos: `username`, `password` (string) | `200`: `{ access_token }`; `401`: `{ error }`; código también devuelve `400` si falta JSON | No en el código | [auth/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/auth/routes.py) |
| Implementado en interfaz | `POST /register` | Registrar usuario | Ninguno | Requeridos: `username`, `password` (string). Opcionales: `name`, `lastname`, `email`, `phone` (string), `date` (string DD/MM/YYYY) | `201`: `{ msg }`; errores `400` (JSON/fecha), `409` (username duplicado), `422` (faltan campos) | No en el código | [auth/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/auth/routes.py) |
| Servicio implementado; interfaz bloqueada | `POST /centers` | Crear centro médico | Ninguno | Requeridos: `name`, `address` (string). Opcional: `phone` (string) | `201`: `{ msg }`; `400` (JSON), `409` (nombre existente), `422` (campos requeridos) | Sí; no se define rol | [centros/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/centros/routes.py) |
| Implementado en interfaz | `GET /centers` | Obtener todos los centros | Ninguno | No aplica | `200`: array de objetos con `name`, `address` y `phone` cuando exista | Sí | [centros/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/centros/routes.py) |
| Implementado en interfaz | `GET /profile` | Obtener perfil del usuario autenticado | Ninguno | No aplica | `200`: objeto con `username`, `name`, `lastname`, `email`, `phone`, `date`; `404`: `{ error }` si no existe | Sí | [usuarios/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/usuarios/routes.py) |
| Implementado en interfaz | `POST /date/create` | Reservar una cita | Ninguno | Requeridos: `center` (string), `date` (string DD/MM/YYYY HH:00:00) | `201`: `{ msg }`; `400` (JSON, fecha o centro), `409` (franja ocupada), `422` (campos requeridos) | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| Servicio implementado; interfaz bloqueada | `POST /date/getByDay` | Consultar citas de un día | Ninguno | Requerido: `day` (string DD/MM/YYYY) | `200`: array de citas con `username`, `date`, `center`; `400`: JSON/fecha ausente o inválida | Sí; no se define rol | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| Implementado en interfaz | `GET /date/getByUser` | Consultar citas activas del usuario autenticado | Ninguno | No aplica | `200`: array de citas con `username`, `date`, `center`, `created_at` | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| Implementado en interfaz | `POST /date/delete` | Cancelar una cita propia | Ninguno | Requeridos: `date` (DD/MM/YYYY HH:00:00), `center` (string) | `200`: `{ msg }`; `400` (JSON/fecha), `401` (no es del usuario), `404` (no encontrada; según implementación), `422` (campos requeridos) | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| Servicio implementado; interfaz bloqueada | `GET /dates` | Obtener todas las citas activas | Ninguno | No aplica | `200`: array de citas con `username`, `date`, `center`, `created_at` | Sí; no se define rol | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |

## Seguimiento de integración y pruebas

- **Implementado en interfaz**: existe una acción accesible desde la pantalla y usa el servicio correspondiente.
- **Solo servicio**: la llamada está implementada, pero deliberadamente no se expone en la interfaz.
- **Bloqueado**: falta autorización de rol/permiso en el contrato de la API para exponer la acción sin riesgos.
- **Probado**: petición real satisfactoria con cuenta válida, contrastada con Swagger. Una respuesta negativa esperada no cuenta como prueba satisfactoria.

| Método y ruta | Servicio | Pantalla/acción | Auth del código | Estado de integración | Probado satisfactoriamente | Evidencia/bloqueo |
|---|---|---|---|---|---:|---|
| `POST /login` | `src/services/authService.js` | Formulario «Iniciar sesión» | No requiere JWT | Implementado en interfaz | [ ] | Una petición previa con credenciales inválidas recibió el `401` JSON esperado; inicio válido pendiente |
| `POST /register` | `src/services/authService.js` | Formulario «Crear cuenta» | No requiere JWT | Implementado en interfaz | [ ] | Pendiente con una cuenta de prueba; crea una cuenta persistente |
| `GET /centers` | `src/services/centerService.js` | Selector de reserva y directorio desplegable | JWT | Implementado en interfaz | [ ] | Pendiente de respuesta con JWT válido |
| `POST /centers` | `src/services/centerService.js` | Sin acción visible | JWT; sin rol definido | Solo servicio; bloqueado en interfaz | [ ] | Crea una entrada compartida. No se expone a pacientes al no existir autorización de gestión en el backend |
| `GET /profile` | `src/services/userService.js` | Nombre de bienvenida del panel | JWT | Implementado en interfaz | [ ] | Pendiente de login válido |
| `POST /date/create` | `src/services/appointmentService.js` | Formulario «Pedir una cita» | JWT | Implementado en interfaz | [ ] | Pendiente; crea una cita persistente y debe probarse con datos autorizados |
| `POST /date/getByDay` | `src/services/appointmentService.js` | Sin acción visible | JWT; sin rol definido | Solo servicio; bloqueado en interfaz | [ ] | Swagger confirma que devuelve `username`, fecha y centro para citas del día; no se limita al usuario autenticado |
| `GET /date/getByUser` | `src/services/appointmentService.js` | Listado «Mis citas» y detalle expandible | JWT | Implementado en interfaz | [ ] | Sin JWT se confirmó `401 Missing Authorization Header`; resultado autenticado pendiente |
| `POST /date/delete` | `src/services/appointmentService.js` | Cancelar cita, confirmación y recarga | JWT | Implementado en interfaz | [ ] | Pendiente; acción destructiva sobre datos reales |
| `GET /dates` | `src/services/appointmentService.js` | Sin acción visible | JWT; sin rol definido | Solo servicio; bloqueado en interfaz | [ ] | Swagger confirma que devuelve citas activas con usernames de todo el sistema |

### Resultado de cobertura

- Endpoints confirmados en Swagger: **10**.
- Endpoints con función de servicio: **10/10**.
- Endpoints expuestos en la interfaz de paciente: **7/10**.
- Endpoints no expuestos por falta de permisos/roles de gestión: **3** (`POST /centers`, `POST /date/getByDay`, `GET /dates`).
- Endpoints probados satisfactoriamente con cuenta válida: **0/10**. Hay comprobaciones negativas previas para `POST /login` (credenciales inválidas) y `GET /date/getByUser` (sin JWT); no se cuentan como operaciones satisfactorias.

La selección de no exponer operaciones globales evita inventar un rol de administrador en frontend: el backend solo comprueba JWT y no define autorización administrativa. Para desbloquearlas, el backend debe aplicar permisos de gestión; una condición visual o un filtro en el navegador no protegería estos datos.

No hay un endpoint de detalle individual de cita: «Ver detalles» expande los campos recibidos por `GET /date/getByUser`; no genera una petición ni una ruta inventada.

## Cliente HTTP y comprobación manual

1. Confirma que el backend y MongoDB están disponibles y que Swagger abre en `http://localhost:5001/apidocs/`.
2. Desde la raíz del frontend, crea la configuración local si aún no existe: `Copy-Item .env.example .env` (PowerShell).
3. Comprueba que `.env` contiene `VITE_API_BASE_URL=http://localhost:5001`. El archivo no se versiona; `.env.example` solo contiene esta URL local, no credenciales.
4. Arranca Vite con `npm run dev` y abre la URL que muestra la terminal.
5. En el acceso de CitasApp, inicia sesión con una cuenta existente. El formulario llama `POST /login` con `{ "username": "...", "password": "..." }`, toma `access_token` en memoria y después consulta `GET /profile`, `GET /date/getByUser` y `GET /centers` con `Authorization: Bearer <token>`.
6. El panel muestra el perfil, las citas reales de esa cuenta y los centros que devuelve el backend. La contraseña se borra al enviar el formulario; «Salir» elimina el token de memoria. No se guarda ninguno de los dos en el navegador.
7. Si no tienes cuenta, usa «Crear cuenta» en la propia página. Envía los campos del formulario a `POST /register`; al completarse, vuelve al acceso para iniciar sesión. No se crean datos de prueba automáticamente.
8. En «Mis citas», expande «Ver detalles» en una cita para consultar los campos recibidos por `GET /date/getByUser`; en «Pedir una cita», abre «Ver centros disponibles» para revisar las direcciones y teléfonos devueltos por `GET /centers`.
9. En «Pedir una cita», elige centro, fecha y hora en punto. La acción llama `POST /date/create` y vuelve a leer las citas del usuario. La cancelación pide confirmación y después llama `POST /date/delete`. Son acciones reales sobre la cuenta y el backend.
10. Para probar operaciones que escriben datos, usa solo una instancia de desarrollo y datos de prueba. `POST /centers` puede crear un centro compartido, `POST /register` crea una cuenta, `POST /date/create` crea una cita y `POST /date/delete` la cancela.
11. Para ejecutar una operación manual disponible en Swagger, abre `http://localhost:5001/apidocs/` e inicia sesión en la app para obtener JWT en la sesión actual. Usa el botón Authorize de Swagger y no guardes ni publiques el token. `POST /date/getByDay` requiere `{"day":"DD/MM/YYYY"}`; `GET /dates` no tiene body. Estas dos consultas y `POST /centers` no se exponen en CitasApp hasta que el backend defina permisos de gestión. Para comprobarlas de forma segura, usa exclusivamente una base de datos de desarrollo sin datos personales reales.

El cliente central maneja errores de red, estados HTTP no satisfactorios, JSON inválido, texto y cuerpos vacíos. Los mensajes de éxito de registro, reserva y cancelación requieren además el campo `msg` esperado. Un `401` con credenciales inválidas confirma el manejo de errores, pero el éxito del flujo autenticado de perfil y citas requiere probarlo con una cuenta válida. Las operaciones de reserva y cancelación deben probarse solo si se acepta modificar datos reales.

### Procedimiento manual por endpoint

Realiza las pruebas que crean/modifican datos solo en una instancia de desarrollo y con cuentas de prueba. En Swagger, usa `Authorize` para añadir el JWT a las operaciones protegidas; la API no define permisos de administrador, por lo que las tres operaciones marcadas como bloqueadas no deben probarse con información personal real.

| Endpoint | Pasos de prueba | Resultado esperado |
|---|---|---|
| `POST /login` | En CitasApp, introduce el usuario y contraseña de una cuenta existente y pulsa «Entrar». Para comprobar el error, repite con credenciales inválidas. | Con cuenta válida: `200` con `access_token`, seguido de carga del panel. Credenciales inválidas: `401` JSON. Solo está comprobado el caso negativo. |
| `POST /register` | En «Crear cuenta», introduce `username`, `password` y, si se desea, `name`, `lastname`, `email`, `phone`, `date` en formato `DD/MM/YYYY`; envía una sola vez. | `201` con `msg` y vuelta al inicio de sesión. No repitas el mismo username: el duplicado responde `409`. No probado aún. |
| `GET /centers` | Inicia sesión en CitasApp. La carga del panel consulta los centros; confirma en DevTools → Network o compara la lista/directorio con Swagger. | `200` con un array de centros (`name`, `address`, `phone`). Requiere JWT. No probado aún con cuenta válida. |
| `POST /centers` | **Solo desarrollo aislado:** en Swagger, autoriza un JWT y envía `{"name":"Centro de prueba único","address":"Dirección de prueba","phone":"910000000"}`. | `201` con `msg`; campos requeridos `name` y `address`, `phone` opcional. Escribe en el catálogo compartido; no está expuesto en la app y no debe probarse con datos reales. |
| `GET /profile` | Inicia sesión en CitasApp y comprueba la petición en DevTools → Network; compara con `GET /profile` autorizado en Swagger. | `200` con los datos del usuario autenticado. Requiere JWT. No probado aún con cuenta válida. |
| `POST /date/create` | En desarrollo, inicia sesión, selecciona un centro, elige fecha y hora en punto y confirma. Comprueba después «Mis citas». | `201` con `msg`; la cita aparece tras recargar con `GET /date/getByUser`. Cambia datos reales; no probado aún. |
| `POST /date/getByDay` | **Bloqueado para la interfaz:** solo en base de desarrollo sin datos personales, autoriza JWT en Swagger y envía `{"day":"25/12/2025"}` (formato `DD/MM/YYYY`). | `200` con array de citas de ese día que incluye `username`, `date` y `center`. No probar sobre datos de pacientes; se necesita permiso administrativo real antes de exponerla. |
| `GET /date/getByUser` | Inicia sesión en CitasApp y revisa «Mis citas» o inspecciona la petición en DevTools → Network. Sin sesión también se puede comprobar el rechazo. | Con JWT: `200` con las citas del usuario; sin JWT: `401 Missing Authorization Header` (esta respuesta negativa ya se observó). Éxito autenticado pendiente. |
| `POST /date/delete` | En desarrollo, pulsa «Cancelar cita» en una cita propia y acepta la confirmación. Comprueba que desaparece tras la recarga. | `200` con `msg`; la cita deja de aparecer en la lista. Operación destructiva y pendiente de prueba. |
| `GET /dates` | **Bloqueado para la interfaz:** solo en base de desarrollo sin datos personales, autoriza JWT en Swagger y ejecuta la petición sin body. | `200` con array de todas las citas activas, incluido `username`; no probar sobre datos reales ni exponer hasta que exista permiso administrativo en backend. |

## Fuentes consultadas

- [README del backend](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/readme.md): instrucciones y URL Swagger anunciada.
- [application.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/application.py): punto de entrada local.
- [app/__init__.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/__init__.py): configuración Swagger y registro de blueprints.
- [docker-compose.yml](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/docker-compose.yml), [Dockerfile](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/Dockerfile) y [nginx.conf](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/nginx.conf): puertos y proxy de la ejecución Docker.
- Rutas: [auth](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/auth/routes.py), [centros](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/centros/routes.py), [citas](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) y [usuarios](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/usuarios/routes.py).
- [Swagger en ejecución](http://localhost:5001/apidocs/) y [especificación en ejecución](http://localhost:5001/apispec_1.json): comprobación local del contrato publicado.
