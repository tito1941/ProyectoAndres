# Rutas de la API

Las rutas salen de la [API Flask del profesor](https://github.com/andriufit/api-citas-flask). Con el backend levantado puedes ver los parámetros y respuestas en [Swagger](http://localhost:5001/apidocs/).

| Método y ruta | Para qué sirve | Dónde se usa |
| --- | --- | --- |
| `POST /register` | Crear una cuenta | Registro |
| `POST /login` | Conseguir el token | Inicio de sesión |
| `GET /profile` | Ver el perfil propio | Panel |
| `GET /centers` | Listar centros | Directorio y reserva |
| `POST /centers` | Crear un centro | Solo servicio |
| `POST /date/create` | Reservar | Formulario de cita |
| `GET /date/getByUser` | Ver mis citas | Agenda |
| `POST /date/delete` | Cancelar una cita propia | Agenda |
| `POST /date/getByDay` | Consultar las citas de un día | Solo servicio |
| `GET /dates` | Ver todas las citas activas | Solo servicio |

Salvo el registro y el inicio de sesión, todas las rutas necesitan token. Las tres marcadas como «Solo servicio» están en el código, pero no en el panel: afectan a datos generales y la API no comprueba un rol de administrador.

Probé las siete acciones visibles en el navegador y las diez rutas contra el Flask oficial usando datos ficticios en memoria. Queda repetir la demo con Docker y MongoDB reales.
