# CAOS Skate Store — Frontend

Aplicación SPA de e-commerce streetwear construida con React, Vite y Bootstrap 5. Consume la API REST del proyecto `stretwear-Backen` (Spring Boot + PostgreSQL) y puede funcionar en modo demo local sin backend.

## Funcionalidades

- Catálogo de productos con búsqueda, categorías y ofertas.
- Carrito persistente en `localStorage`, cantidades y eliminación.
- Checkout con validación por campo, tipo de entrega y confirmación de compra.
- Registro de clientes en `/registro` con inicio de sesión automático.
- Login por correo con perfiles de administrador, empleado y cliente, y redirección al panel correcto según el rol.
- Panel administrativo con CRUD de productos y bandeja de mensajes de contacto.
- Panel de empleado para revisar y actualizar el estado de pedidos.
- Historial de compras para clientes.
- Navegación con React Router, enlaces activos con `NavLink`, página 404 y detalle dinámico en `/productos/:id`.
- Rutas privadas centralizadas mediante `ProtectedRoute`.
- Renovación automática del access token con el refresh token.
- Interfaz responsiva con Bootstrap 5.3.9 y Bootstrap Icons: navbar con menú hamburguesa, grilla y formularios.
- Video HTML5 con controles en la portada (`public/media/video-caos.mp4`).
- Footer informativo de cuatro columnas: marca, tienda, cuenta y datos de contacto.
- Validación accesible: `required`, `autocomplete`, `aria-invalid`, `aria-describedby`, mensajes por campo y resumen con `role="alert"`.
- Confirmación antes de eliminar artículos o productos.

## Estructura principal

```text
docs/             # Manual de usuario, integración y capturas
public/
├── img/
│   ├── branding/  # Ojo 3D y fotografía de Virgil Abloh
│   ├── carousel/  # Imágenes del carrusel urbano
│   └── productos/ # Imágenes del catálogo
└── media/         # Video de portada

src/
├── components/    # Componentes y vistas reutilizables
├── data/          # Productos, pedidos, persistencia local y cliente de API
├── pages/         # Vistas completas
├── routes/        # ProtectedRoute
├── test/          # Pruebas con Vitest y Testing Library
└── utils/         # Utilidades compartidas
```

La versión anterior en HTML fue retirada; la aplicación actual se ejecuta exclusivamente con React y Vite.

## Requisitos

- Node.js 20 o superior.
- Backend `stretwear-Backen` en ejecución (opcional; sin él se usa el modo demo local).

## Instalación y comandos

```bash
npm install
npm run dev       # servidor de desarrollo
npm test          # pruebas (84 casos)
npm run coverage  # pruebas + reporte de cobertura
npm run build     # build de producción
```

## Conexión con el backend

El frontend agrega `/api/v1` a las rutas de la API. En despliegues, configura `VITE_CATALOG_API_URL` con la URL base del backend **sin** el prefijo `/api/v1`.

### Desarrollo local (con proxy de Vite)

Vite reescribe `/caos-api` hacia `http://localhost:8080`. Desde CMD:

```cmd
set "VITE_CATALOG_API_URL=/caos-api" && npm.cmd run dev -- --port 5173 --strictPort
```

Desde PowerShell:

```powershell
$env:VITE_CATALOG_API_URL="/caos-api"; npm run dev -- --port 5173 --strictPort
```

### Producción

En Vercel define:

```text
VITE_CATALOG_API_URL=https://caos-backend-13ka.onrender.com
```

Sin esa variable la aplicación arranca en modo demo local: el catálogo y los pedidos usan `localStorage`, el login valida las cuentas de demostración y el registro queda deshabilitado.

## Comportamiento con el backend conectado

- Login: `POST /api/v1/auth/login`; guarda access token y refresh token.
- Registro: `POST /api/v1/auth/register` y login automático.
- Sesión: `GET /api/v1/users/me`.
- Renovación: ante un `401`, llama a `POST /api/v1/auth/refresh` y reintenta la petición original.
- Checkout: requiere sesión de cliente y crea pedidos con `POST /api/v1/orders`.
- Mi cuenta: `GET /api/v1/orders`.
- Panel de empleado: `GET /api/v1/orders` y `PATCH /api/v1/orders/{id}/status`.
- Administración: `POST`, `PUT` y `DELETE` sobre `/api/v1/products`.
- Contacto: `POST /api/v1/contact`; bandeja con `GET /api/v1/contact`.

## Calidad

- Diseño responsive para móvil, tablet y escritorio.
- **84 pruebas** con Vitest y Testing Library, todas aprobadas.
- Cobertura real: **92,51 % statements**, **86,4 % branches**, **82,26 % funciones**, **92,51 % líneas**.
- Umbrales de cobertura en `vite.config.js`: 90 % statements, 85 % branches, 80 % funciones, 90 % líneas.
- Detalle en [DOCUMENTO-COBERTURA-TESTING.md](DOCUMENTO-COBERTURA-TESTING.md).
- Requisitos y arquitectura en [ERS-V2.md](ERS-V2.md).
- Uso de la aplicación en [docs/MANUAL-DE-USUARIO.md](docs/MANUAL-DE-USUARIO.md).
- Contrato e integración con el backend en [docs/DOCUMENTACION-INTEGRACION.md](docs/DOCUMENTACION-INTEGRACION.md).

## Despliegue

Frontend publicado en Vercel:

https://streetwear-react.vercel.app

Backend publicado en Render:

https://caos-backend-13ka.onrender.com

Documentación de la API (Swagger):

https://caos-backend-13ka.onrender.com/swagger-ui/index.html

## Accesos demo (modo local)

| Perfil | Correo |
| --- | --- |
| Administrador | admin@caos.cl |
| Empleado | empleado@caos.cl |
| Cliente | cliente@caos.cl |

Contraseña para todos: `CAOS2026!`.

En el modo API las cuentas se crean en la base de datos y las cuentas de administrador y empleado dependen de las variables `CAOS_ADMIN_INITIAL_PASSWORD` y `CAOS_EMPLOYEE_INITIAL_PASSWORD` del backend.
