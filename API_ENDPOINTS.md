# Inventario de endpoints — API Citas Flask

Este inventario corresponde al **Día 1** del plan. Las rutas se han contrastado con el código publicado del backend; el frontend todavía no realiza peticiones y todas las operaciones están pendientes.

## Ejecución del backend y Swagger

- El README del backend recomienda `docker-compose up --build`; el servicio `nginx` publica el puerto del host `5001` y reenvía al servicio Flask en el puerto `5001`.
- El README anuncia Swagger en **http://localhost:5001/apidocs/**. La aplicación configura la UI en `/apidocs/` y la especificación en `/apispec_1.json`.
- Para ejecución local sin Docker, el README indica instalar `requirements.txt`, configurar MongoDB e iniciar `python application.py`. Esa ruta de ejecución no fija host ni puerto en el código de entrada; la URL alcanzable en ese modo queda **pendiente de verificar en ejecución**.
- El backend del profesor no está clonado ni ejecutándose en este directorio. Por tanto, la URL Docker se ha comprobado en su documentación y configuración publicada, pero no se ha confirmado aquí con una petición real. La interfaz Swagger en vivo y cualquier diferencia entre ella y el código también quedan **pendientes de verificar**.

## Seguridad y lectura del inventario

- Los cuatro blueprints se registran sin `url_prefix`; las rutas de la tabla son las rutas completas.
- Se considera que una operación requiere JWT cuando su función tiene `@jwt_required()`. Según el código, `/login` y `/register` son públicas; el resto requieren JWT.
- Hay una posible discrepancia documental: la plantilla Swagger declara seguridad `Bearer` globalmente, mientras que login y registro no tienen protección JWT en el código. Para la aplicación se toma como requisito efectivo el decorador de cada ruta; conviene comprobar en Swagger en ejecución qué muestra para esas dos operaciones.
- Los campos de fecha usan los formatos literales DD/MM/YYYY y DD/MM/YYYY HH:00:00 indicados en las rutas. No se han inferido parámetros de consulta; las operaciones que reciben datos los leen de un cuerpo JSON.
- En las respuestas de citas, el backend transforma `day` y `hour` en `date` y omite `_id`. Como el código devuelve otros campos almacenados y no los elimina todos, podrían aparecer campos adicionales como `cancel`; el esquema Swagger documenta solo los campos listados en la tabla.

## Endpoints

| Estado | Método y ruta | Propósito | Parámetros | Body JSON | Respuesta esperada | JWT | Fuente |
|---|---|---|---|---|---|---|---|
| [ ] Pendiente | `POST /login` | Iniciar sesión y obtener token | Ninguno | Requeridos: `username`, `password` (string) | `200`: `{ access_token }`; `401`: `{ error }`; código también devuelve `400` si falta JSON | No en el código | [auth/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/auth/routes.py) |
| [ ] Pendiente | `POST /register` | Registrar usuario | Ninguno | Requeridos: `username`, `password` (string). Opcionales: `name`, `lastname`, `email`, `phone` (string), `date` (string DD/MM/YYYY) | `201`: `{ msg }`; errores `400` (JSON/fecha), `409` (username duplicado), `422` (faltan campos) | No en el código | [auth/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/auth/routes.py) |
| [ ] Pendiente | `POST /centers` | Crear centro médico | Ninguno | Requeridos: `name`, `address` (string). Opcional: `phone` (string) | `201`: `{ msg }`; `400` (JSON), `409` (nombre existente), `422` (campos requeridos) | Sí | [centros/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/centros/routes.py) |
| [ ] Pendiente | `GET /centers` | Obtener todos los centros | Ninguno | No aplica | `200`: array de objetos con `name`, `address` y `phone` cuando exista | Sí | [centros/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/centros/routes.py) |
| [ ] Pendiente | `GET /profile` | Obtener perfil del usuario autenticado | Ninguno | No aplica | `200`: objeto con `username`, `name`, `lastname`, `email`, `phone`, `date`; `404`: `{ error }` si no existe | Sí | [usuarios/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/usuarios/routes.py) |
| [ ] Pendiente | `POST /date/create` | Reservar una cita | Ninguno | Requeridos: `center` (string), `date` (string DD/MM/YYYY HH:00:00) | `201`: `{ msg }`; `400` (JSON, fecha o centro), `409` (franja ocupada), `422` (campos requeridos) | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| [ ] Pendiente | `POST /date/getByDay` | Consultar citas de un día | Ninguno | Requerido: `day` (string DD/MM/YYYY) | `200`: array de citas con `username`, `date`, `center`; `400`: JSON/fecha ausente o inválida | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| [ ] Pendiente | `GET /date/getByUser` | Consultar citas activas del usuario autenticado | Ninguno | No aplica | `200`: array de citas con `username`, `date`, `center`, `created_at` | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| [ ] Pendiente | `POST /date/delete` | Cancelar una cita propia | Ninguno | Requeridos: `date` (DD/MM/YYYY HH:00:00), `center` (string) | `200`: `{ msg }`; `400` (JSON/fecha), `401` (no es del usuario), `404` (no encontrada; según implementación), `422` (campos requeridos) | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |
| [ ] Pendiente | `GET /dates` | Obtener todas las citas activas | Ninguno | No aplica | `200`: array de citas con `username`, `date`, `center`, `created_at` | Sí | [citas/routes.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) |

## Seguimiento de cobertura

Marca un único estado por endpoint al avanzar:

- **Pendiente**: aún no integrado.
- **Implementado**: integrado en la interfaz/servicio.
- **Probado**: petición real verificada y resultado contrastado con Swagger.

| Endpoint | Pendiente | Implementado | Probado |
|---|---:|---:|---:|
| `POST /login` | [x] | [ ] | [ ] |
| `POST /register` | [x] | [ ] | [ ] |
| `POST /centers` | [x] | [ ] | [ ] |
| `GET /centers` | [x] | [ ] | [ ] |
| `GET /profile` | [x] | [ ] | [ ] |
| `POST /date/create` | [x] | [ ] | [ ] |
| `POST /date/getByDay` | [x] | [ ] | [ ] |
| `GET /date/getByUser` | [x] | [ ] | [ ] |
| `POST /date/delete` | [x] | [ ] | [ ] |
| `GET /dates` | [x] | [ ] | [ ] |

## Fuentes consultadas

- [README del backend](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/readme.md): instrucciones y URL Swagger anunciada.
- [application.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/application.py): punto de entrada local.
- [app/__init__.py](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/__init__.py): configuración Swagger y registro de blueprints.
- [docker-compose.yml](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/docker-compose.yml), [Dockerfile](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/Dockerfile) y [nginx.conf](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/nginx.conf): puertos y proxy de la ejecución Docker.
- Rutas: [auth](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/auth/routes.py), [centros](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/centros/routes.py), [citas](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/citas/routes.py) y [usuarios](https://github.com/andriufit/api-citas-flask/blob/e4fb3d7e63c9522a33c63424443749d69fc99ad4/app/blueprints/usuarios/routes.py).
