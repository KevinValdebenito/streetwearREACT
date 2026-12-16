# Documentación de integración — Frontend ↔ Backend

Este documento describe cómo se comunican `streetwearREACT` (frontend) y `stretwear-Backen` (backend), las variables de entorno y el contrato de la API.

## 1. Arquitectura general

```text
Navegador (SPA React + Vite + Bootstrap)
        │  HTTPS / JSON
        ▼
Frontend Vercel  ──►  API REST Spring Boot (Render)
                         │
                         ▼
                    PostgreSQL
```

- Frontend: `https://streetwear-react.vercel.app`
- Backend: `https://caos-backend-13ka.onrender.com`
- Swagger: `https://caos-backend-13ka.onrender.com/swagger-ui/index.html`

## 2. Variables de entorno

### Frontend

| Variable | Ejemplo | Descripción |
| --- | --- | --- |
| `VITE_CATALOG_API_URL` | `https://caos-backend-13ka.onrender.com` | URL base del backend, **sin** `/api/v1`. Si falta, la tienda usa el modo demo local. |

En desarrollo se recomienda usar el proxy de Vite con `/caos-api`:

```cmd
set "VITE_CATALOG_API_URL=/caos-api" && npm.cmd run dev -- --port 5173 --strictPort
```

El proxy de `vite.config.js` reescribe `/caos-api` a `http://localhost:8080`.

### Backend

| Variable | Descripción |
| --- | --- |
| `CAOS_JWT_SECRET` | Secreto para firmar los JWT. Obligatorio en producción. |
| `CAOS_FRONTEND_ORIGIN` | Origen permitido por CORS (URL de Vercel). |
| `SPRING_DATASOURCE_URL` / usuario / contraseña | Conexión a PostgreSQL. |
| `CAOS_ADMIN_INITIAL_PASSWORD` | Contraseña inicial del administrador (opcional). |
| `CAOS_EMPLOYEE_INITIAL_PASSWORD` | Contraseña inicial del empleado (opcional). |
| `CAOS_CUSTOMER_INITIAL_PASSWORD` | Contraseña inicial del cliente demo (opcional). |

Las cuentas iniciales solo se crean si existen esas contraseñas; no hay credenciales fijas en el repositorio.

## 3. Cliente HTTP del frontend

`src/data/catalogApi.js` crea una instancia de Axios:

- `baseURL` = `import.meta.env.VITE_CATALOG_API_URL`
- `timeout` = 8000 ms
- Guarda el access token en `localStorage` bajo `CAOS-api-token` y el refresh token bajo `CAOS-api-refresh-token`.
- Interceptor de respuesta: ante un `401` (excepto en `/auth/login` y `/auth/refresh`), llama a `POST /api/v1/auth/refresh`, guarda el nuevo par de tokens y reintenta la petición original una sola vez.
- Si el refresh falla, limpia la sesión y emite el evento `caos:session-expired` para que la app vuelva al login.

`src/data/storeApi.js` agrupa las operaciones autenticadas y agrega la cabecera `Authorization: Bearer <token>`.

## 4. Contrato de la API

Base: `/api/v1`. Todas las respuestas son JSON.

### 4.1 Autenticación

| Método | Ruta | Autenticación | Descripción |
| --- | --- | --- | --- |
| POST | `/auth/register` | Pública | Crea una cuenta. Responde `201`. |
| POST | `/auth/login` | Pública | Valida credenciales y devuelve tokens. |
| POST | `/auth/refresh` | Pública (requiere refresh token) | Renueva el par de tokens. |

**Registro** — `POST /api/v1/auth/register`

```json
{ "name": "Ana Pérez", "email": "ana@caos.cl", "password": "secreto123" }
```

Respuesta `201`:

```json
{ "id": 6, "name": "Ana Pérez", "email": "ana@caos.cl", "role": "customer" }
```

Errores:
- `409` si el correo ya está registrado (`detail` con el motivo).
- `400` con `errors` por campo cuando falla la validación.

**Login** — `POST /api/v1/auth/login`

```json
{ "email": "ana@caos.cl", "password": "secreto123" }
```

Respuesta `200`:

```json
{
  "token": "<jwt>",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "role": "customer",
  "refreshToken": "<refresh>",
  "refreshExpiresIn": 604800
}
```

Después del login el frontend llama a `GET /users/me` para hidratar la sesión.

**Refresh** — `POST /api/v1/auth/refresh`

```json
{ "refreshToken": "<refresh>" }
```

Devuelve el mismo formato que el login.

### 4.2 Usuarios

| Método | Ruta | Roles | Descripción |
| --- | --- | --- | --- |
| GET | `/users/me` | Autenticado | Devuelve el usuario de la sesión. |
| PUT | `/users/me` | Autenticado | Actualiza los datos del usuario. |
| DELETE | `/users/me` | Autenticado | Elimina la cuenta (`204`). |

`GET /users/me` → `{ "id": 6, "name": "Ana Pérez", "email": "ana@caos.cl", "role": "customer" }`

### 4.3 Productos

| Método | Ruta | Roles | Descripción |
| --- | --- | --- | --- |
| GET | `/products` | Pública | Lista de productos. |
| GET | `/products/{id}` | Pública | Detalle de un producto. |
| POST | `/products` | Administrador | Crea un producto (`201`). |
| PUT | `/products/{id}` | Administrador | Actualiza un producto. |
| DELETE | `/products/{id}` | Administrador | Elimina un producto (`204`). |

Cuerpo de creación/edición:

```json
{
  "name": "Polera Thrasher Black",
  "category": "Ropa",
  "price": 24990,
  "stock": 10,
  "image": "/img/productos/polera-thrasher.webp",
  "featured": true
}
```

### 4.4 Pedidos

| Método | Ruta | Roles | Descripción |
| --- | --- | --- | --- |
| POST | `/orders` | Cliente | Crea un pedido (`201`). |
| GET | `/orders` | Cliente, empleado, administrador | Lista pedidos (el cliente ve los propios). |
| GET | `/orders/{id}` | Cliente, empleado, administrador | Detalle de un pedido. |
| PATCH | `/orders/{id}/status` | Empleado, administrador | Cambia el estado del pedido. |

Cuerpo de creación:

```json
{
  "name": "Ana Pérez",
  "address": "Av. Central 123, Santiago",
  "delivery": "normal",
  "items": [ { "productId": 1, "quantity": 2 } ]
}
```

`delivery` acepta `normal` o `express`. `items` debe tener entre 1 y 50 elementos.

Estructura de respuesta de pedido:

```json
{
  "id": 12,
  "name": "Ana Pérez",
  "email": "ana@caos.cl",
  "address": "Av. Central 123, Santiago",
  "delivery": "normal",
  "total": 49980,
  "status": "Pendiente",
  "createdAt": "2026-12-15T12:00:00Z",
  "items": [ { "productId": 1, "quantity": 2 } ]
}
```

Cambio de estado — `PATCH /orders/{id}/status`:

```json
{ "status": "Enviado" }
```

### 4.5 Contacto

| Método | Ruta | Roles | Descripción |
| --- | --- | --- | --- |
| POST | `/contact` | Pública | Envía un mensaje (`201`). |
| GET | `/contact` | Administrador | Lista los mensajes recibidos. |

Cuerpo:

```json
{ "name": "Ana", "email": "ana@test.cl", "message": "Quiero una tabla" }
```

## 5. Formato de errores

El backend usa `ProblemDetail` y agrega un mapa `errors` con los mensajes por campo:

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "Revisa los datos enviados",
  "errors": {
    "email": "debe ser una dirección de correo bien formada",
    "password": "no debe estar vacío"
  }
}
```

El frontend:

- Muestra `errors[campo]` debajo de cada campo afectado.
- Muestra `detail` como resumen con `role="alert"`.
- Para `409` en registro, ubica el `detail` en el campo de correo.

## 6. Flujos integrados

### Registro + login automático

1. `POST /auth/register` → `201`.
2. `POST /auth/login` con las mismas credenciales.
3. Guarda `token` y `refreshToken` en `localStorage`.
4. `GET /users/me` para obtener el perfil.
5. Redirige a `/mi-cuenta`.

### Compra

1. El cliente inicia sesión.
2. Checkout valida los campos en el navegador.
3. `POST /orders` con los ítems del carrito.
4. El backend descuenta stock y devuelve el pedido.
5. El frontend vacía el carrito y muestra la confirmación.

### Renovación de token

1. Una petición autenticada recibe `401`.
2. El interceptor llama a `/auth/refresh`.
3. Guarda el nuevo par de tokens y reintenta la petición.
4. Si el refresh falla, limpia la sesión y emite `caos:session-expired`.

## 7. CORS

El backend permite el origen definido en `CAOS_FRONTEND_ORIGIN`. Para desarrollo local se permite `http://localhost:5173`. Si el frontend llama directamente al backend, ese origen debe coincidir; si se usa el proxy `/caos-api`, la petición sale desde el mismo origen del frontend.

## 8. Verificación rápida

```bash
# Login de prueba (reemplaza el correo por uno registrado)
curl -X POST https://caos-backend-13ka.onrender.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ana@caos.cl","password":"secreto123"}'

# Pedidos con el token obtenido
curl https://caos-backend-13ka.onrender.com/api/v1/orders \
  -H "Authorization: Bearer <token>"

# Swagger
https://caos-backend-13ka.onrender.com/swagger-ui/index.html
```

## 9. Problemas frecuentes

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| El registro está deshabilitado | Falta `VITE_CATALOG_API_URL` | Definir la variable y reiniciar el servidor |
| `401` inmediato tras login | Token expirado o secreto distinto | Revisar `CAOS_JWT_SECRET` y la hora del servidor |
| Error de CORS | Origen no permitido | Ajustar `CAOS_FRONTEND_ORIGIN` |
| El backend tarda la primera petición | Render en frío | Reintentar a los pocos segundos |
| `409` al registrarse | Correo ya existe | Iniciar sesión o usar otro correo |
