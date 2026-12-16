# CAOS Skate Store

## Funcionalidades

- Catálogo de productos con búsqueda, categorías y ofertas.
- Carrito persistente en `localStorage`, cantidades y eliminación.
- Checkout con validación de datos, tipo de entrega y confirmación de compra.
- Panel administrativo con CRUD sobre una fuente de datos JavaScript persistida en `localStorage`.
- Login general por correo con perfiles de administrador, empleado y cliente.
- Panel de empleado para revisar y actualizar el estado de pedidos.
- Historial de compras para clientes.
- Navegación con rutas mediante React Router.
- Enlaces activos con `NavLink`, página 404 y detalle dinámico en `/productos/:id`.
- Rutas privadas centralizadas mediante `ProtectedRoute`.
- Pantallas grandes divididas en subcomponentes reutilizables (`AdminForm`, `AdminProductList`, `CartItem`, `CartSummary`, `CheckoutForm` y `OrderSummary`).
- Confirmación antes de eliminar artículos o productos.

## Estructura principal

```text
public/img/
├── branding/    # Ojo 3D y fotografía de Virgil Abloh
├── carousel/    # Imágenes del carrusel urbano
└── productos/   # Imágenes del catálogo

src/
├── components/  # Componentes y vistas reutilizables
├── data/        # Productos, pedidos y persistencia local
├── test/        # Pruebas unitarias
└── utils/       # Utilidades compartidas
```

## La versión anterior en HTML fue retirada; la aplicación actual se ejecuta exclusivamente con React y Vite.

## Calidad

Diseño responsive para móvil, tablet y escritorio.
49 pruebas con Vitest y Testing Library, todas aprobadas.
Cobertura real: 81,97 % statements, 85,11 % branches, 74,35 % funciones, 81,97 % líneas. Detalle en DOCUMENTO-COBERTURA-TESTING.md.
Requisitos y arquitectura en ERS-V2.md.

## Comandos

```bash
npm install
npm run dev
npm test
npm run coverage
npm run build
```

Para conectar Vite con el backend local desde CMD, inicia el frontend con:

```cmd
set "VITE_CATALOG_API_URL=/caos-api" && npm.cmd run dev -- --port 5173 --strictPort
```

El frontend agrega `/api/v1` a las rutas de la API. En despliegues, configura `VITE_CATALOG_API_URL` con la URL base del backend, sin el prefijo `/api/v1`.

Con el backend conectado, el frontend guarda el access token y el refresh token; cuando una llamada recibe un `401`, renueva el par en `/api/v1/auth/refresh` y reintenta la llamada original.

Con el backend conectado, el checkout requiere una sesión de cliente y crea pedidos mediante `POST /api/v1/orders`. Mi cuenta consulta `GET /api/v1/orders`; el panel de empleado consulta la misma ruta y actualiza estados con `PATCH /api/v1/orders/{id}/status`.

## Despliegue

La aplicación está publicada en Vercel:

https://streetwear-react.vercel.app


## Accesos demo

Correo: admin@caos.cl
Perfil: administrador
Correo: empleado@caos.cl
Perfil: empleado
Correo: cliente@caos.cl
Perfil: cliente
Contraseña: CAOS2026!
