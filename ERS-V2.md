# ERS V2 — CAOS Skate Store

## Propósito

Migrar la tienda original HTML/CSS a una aplicación full stack moderna, manteniendo la identidad visual streetwear y agregando un flujo de compra real con autenticación, pedidos y administración de catálogo.

## Alcance

Aplicación web compuesta por dos proyectos:

- **Frontend** (`streetwearREACT`): SPA construida con React, Vite y Bootstrap 5.
- **Backend** (`stretwear-Backen`): API REST con Spring Boot, persistencia en PostgreSQL y autenticación JWT.

La tienda funciona en dos modos:

- **Modo API**: cuando `VITE_CATALOG_API_URL` está configurada, el catálogo, el login, el registro, los pedidos y el contacto usan el backend real.
- **Modo demo local**: sin backend, el catálogo y los pedidos se guardan en `localStorage` y el login usa cuentas de demostración.

## Perfiles de usuario

| Perfil | Acceso |
| --- | --- |
| Visitante | Catálogo, carrito y checkout |
| Cliente | Registro, historial de sus pedidos y cuenta |
| Empleado | Panel de pedidos y actualización de estados |
| Administrador | CRUD de productos, pedidos y bandeja de contacto |

En el modo API los usuarios se crean en PostgreSQL y la sesión se valida con JWT (access token + refresh token). Las cuentas iniciales de administrador y empleado solo se crean si el backend define `CAOS_ADMIN_INITIAL_PASSWORD` y `CAOS_EMPLOYEE_INITIAL_PASSWORD`; nunca se guardan contraseñas en el repositorio.

En el modo demo local las cuentas son `admin@caos.cl`, `empleado@caos.cl` y `cliente@caos.cl`, con contraseña `CAOS2026!`, y el perfil se detecta por el correo.

## Requisitos funcionales

1. El visitante puede navegar por productos, categorías y ofertas.
2. El visitante puede buscar productos y agregarlos al carrito.
3. El carrito permite modificar cantidades, eliminar productos y revisar el total.
4. El checkout solicita nombre, correo, dirección y tipo de entrega, con validación por campo.
5. El sistema valida campos obligatorios y muestra confirmación de compra.
6. El visitante puede registrarse como cliente en `/registro`; al crear la cuenta se inicia sesión automáticamente.
7. El administrador puede crear, actualizar y eliminar productos (CRUD).
8. El administrador puede marcar productos como destacados para controlar las ofertas.
9. El empleado puede revisar los pedidos y actualizar su estado.
10. El cliente puede consultar el historial de sus pedidos.
11. El visitante puede enviar mensajes desde la página de contacto; el administrador los revisa en una bandeja.
12. La sesión se renueva automáticamente cuando el access token expira, mediante el refresh token.
13. El sistema redirige después del login al panel correspondiente al rol del usuario.
14. Los productos, el carrito y los pedidos persisten entre recargas.

## Requisitos no funcionales

- Frontend construido con React, Vite y Bootstrap 5.3 (navbar responsivo, grilla y formularios).
- Backend construido con Spring Boot y PostgreSQL, con API REST versionada en `/api/v1`.
- Autenticación y autorización con JWT por rol (administrador, empleado, cliente).
- Componentes reutilizables con props y estado local; rutas con React Router y rutas privadas con `ProtectedRoute`.
- Diseño responsive para móvil, tablet y escritorio, con menú hamburguesa en pantallas pequeñas.
- Accesibilidad: etiquetas asociadas a campos, `required`, `autocomplete`, `aria-invalid`, `aria-describedby` y mensajes de error con `role="alert"`.
- Pruebas unitarias e de integración con Vitest y Testing Library; cobertura mínima exigida en `vite.config.js` (90/85/80/90).
- Documentación de ERS, cobertura, manual de usuario, API e integración en `docs/`.
- Despliegue del frontend en Vercel y del backend en Render.

## Arquitectura

**Frontend**: `App` coordina el estado global del carrito y React Router define las rutas. Las entradas de `src/pages` representan vistas completas y usan componentes de `src/components` para la interfaz reutilizable. `src/data/products.js` y `src/data/orders.js` implementan la persistencia local; `src/data/storeApi.js` y `src/data/catalogApi.js` concentran las llamadas a la API y el manejo de tokens. Las rutas privadas se centralizan en `src/routes/ProtectedRoute.jsx`.

**Backend**: controladores REST bajo `/api/v1` (`auth`, `products`, `orders`, `contact`, `users`), servicios de negocio, repositorios JPA sobre PostgreSQL, seguridad con JWT y un manejador global de errores (`ApiExceptionHandler`) que devuelve `ProblemDetail` con el detalle de validación por campo.

## Cambios respecto de la versión anterior

- Se migró de una tienda sin backend a una arquitectura full stack con Spring Boot y PostgreSQL.
- Se incorporó autenticación real con JWT, refresh token y autorización por rol.
- Se agregó registro de clientes con inicio de sesión automático.
- Se agregó panel de empleado para actualizar estados de pedidos.
- Se agregó historial de compras para clientes.
- La compra descuenta stock y genera un pedido persistente en la base de datos.
- Se integró Bootstrap 5.3.9 y Bootstrap Icons: navbar responsivo con menú hamburguesa, grilla y formularios.
- Se agregó video HTML5 en la portada y un footer informativo de cuatro columnas.
- Se agregó validación por campo en Login, Checkout, Administración, Contacto y Registro.
- Se agregó una bandeja de mensajes de contacto para administración.
- Se agregó carrusel urbano y logo animado en el encabezado.
- Se agregó confirmación antes de eliminar artículos del carrito y productos del panel administrativo.
- Se amplió la suite de pruebas de 37 a 84 casos.
- La versión HTML fue retirada; la aplicación se ejecuta solo con React y Vite.

## Limitaciones conocidas

- No hay integración con pasarela de pago real: el checkout registra el pedido, pero no cobra.
- El modo demo local no valida credenciales contra el servidor y no debe usarse en producción.
- Las imágenes de productos se referencian por ruta y no existe un gestor de archivos subidos.
- El envío de correo de confirmación no está implementado; los mensajes de contacto se consultan desde la bandeja interna.
