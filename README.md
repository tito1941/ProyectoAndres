# CitasApp

Web para pedir y cancelar citas médicas. El frontend usa JavaScript y Vite y se conecta a la [API Flask del profesor](https://github.com/andriufit/api-citas-flask).

## Cómo arrancarlo

1. En la carpeta del backend, ejecuta `docker compose up --build`. La API queda en `http://localhost:5001` y [Swagger](http://localhost:5001/apidocs/) permite ver las rutas.
2. En la carpeta del frontend, ejecuta `npm ci`. Si no tienes `.env`, crea uno copiando `.env.example`.
3. Ejecuta `npm run dev` y abre la dirección que salga en la terminal. `npm run build` genera la versión compilada.

## Librerías que uso

- `date-fns`: comprueba fechas y lee las fechas de las citas.
- `imask`: pone las barras al escribir la fecha de nacimiento.
- `sweetalert2`: pide confirmación antes de cancelar una cita.

## Demo

Crea una cuenta ficticia, inicia sesión, reserva una cita y comprueba que sale en «Mis citas». Después cancélala y comprueba que desaparece.

El formulario llama a un servicio de `src/services/`; ese servicio usa `apiClient.js` para hablar con Flask. La vista actualiza la agenda con la respuesta. En [API_ENDPOINTS.md](API_ENDPOINTS.md) están las rutas y lo que se probó.
