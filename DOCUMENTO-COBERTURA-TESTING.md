# Documento de cobertura de testing

## Herramientas

El proyecto utiliza Vitest como runner, `jsdom` para simular el navegador y React Testing Library para validar el DOM desde la perspectiva del usuario. `vi.fn()` se utiliza como mock para verificar callbacks y llamadas a la API, y `vi.stubEnv` permite activar la conexión con el backend dentro de las pruebas.

## Alcance

La suite contiene **84 pruebas** distribuidas en **10 archivos**:

| Área | Casos cubiertos |
| --- | --- |
| Componentes | Productos, carrito, checkout, resultado, encabezado con menú responsivo, carrusel y video HTML5 |
| Autenticación | Credenciales inválidas, validación por campo y detección de perfiles administrador, empleado y cliente |
| Redirección por rol | Admin → `/admin`, empleado → `/pedidos`, cliente → `/mi-cuenta`, con respeto de la ruta de origen permitida |
| Rutas protegidas | Acceso y expulsión por rol en `/admin`, `/pedidos` y `/mi-cuenta`; envío al login sin sesión |
| Registro | Validación de nombre, correo y contraseña; error 409 de correo duplicado; errores 400 por campo; alta + login automático |
| Administración | Crear, actualizar stock y eliminar productos; validación por campo del formulario |
| Operación | Actualización de estados de pedidos desde el panel de empleado |
| Cliente | Historial filtrado por correo y estado vacío |
| Contacto | Validación por campo, formato de correo, envío exitoso y error de red |
| Bandeja de contacto | Listado de mensajes, bandeja vacía, error de consulta y aviso sin token |
| Catálogo | Búsqueda, categorías, ofertas y navegación desde la portada |
| Footer | Marca, enlaces de tienda y cuenta, redes sociales y datos de contacto |
| API | Integración de checkout y pedidos, actualización de estados y renovación automática del token |
| Persistencia | Lectura, escritura y eliminación de `localStorage`, productos y pedidos |
| Flujo de compra | Agregar productos, modificar cantidades, validar checkout y confirmar compra |

Archivos de prueba:

| Archivo | Pruebas | Contenido |
| --- | --- | --- |
| `src/test/app.test.jsx` | 16 | Flujos principales de la tienda y footer informativo |
| `src/test/components.test.jsx` | 20 | Componentes, roles, vistas, validación y video de portada |
| `src/test/routing.test.jsx` | 16 | Enlaces activos, detalle dinámico, rutas protegidas, 404, redirección por rol y `/registro` |
| `src/test/catalog-api.test.jsx` | 6 | Integración con la API, checkout y renovación del token |
| `src/test/data.test.js` | 5 | Persistencia y operaciones de productos/pedidos |
| `src/test/store-api.test.js` | 7 | Registro, login, pedidos, productos y contacto |
| `src/test/register.test.jsx` | 5 | Validación del formulario y respuestas de error de la API |
| `src/test/register-demo.test.jsx` | 1 | Registro deshabilitado sin conexión a la API |
| `src/test/contact.test.jsx` | 4 | Validación y envío del formulario de contacto |
| `src/test/contact-inbox.test.jsx` | 4 | Bandeja de mensajes de contacto |

Últimos resultados validados:

- **84/84 pruebas exitosas**.
- **92,51 % de statements**.
- **86,4 % de branches**.
- **82,26 % de funciones**.
- **92,51 % de líneas**.

Umbrales configurados en `vite.config.js` (`test.coverage.thresholds`): **90 % statements**, **85 % branches**, **80 % funciones** y **90 % líneas**. La ejecución de `npm run coverage` falla si la cobertura baja de esos valores.

## Análisis

| Carpeta | % Stmts | % Branch | % Funcs | % Lines |
| --- | --- | --- | --- | --- |
| `src/components` | 93,92 | 80,55 | 85,24 | 93,92 |
| `src/data` | 93,72 | 90,00 | 93,10 | 93,72 |
| `src/pages` | 97,21 | 94,89 | 83,87 | 97,21 |
| `src/routes` | 100 | 100 | 100 | 100 |
| `src/utils` | 100 | 100 | 100 | 100 |
| `src/App.jsx` | 84,05 | 87,50 | 50,00 | 84,05 |

Los componentes (`src/components`) superan el 93 % de statements; destacan `Register.jsx` (96,52 %), `Login.jsx` (87,6 %), `Checkout.jsx` (93,33 %) y varios componentes con 100 % (`ProductCard`, `ProductGrid`, `Cart`, `CartItem`, `CartSummary`, `CheckoutForm`, `OrderSummary`, `Result`). La lógica de datos (`src/data`) alcanza 93,72 % de statements, con `storeApi.js`, `products.js`, `orders.js` y `storage.js` al 100 %; `catalogApi.js` cubre el flujo de refresh y reintento.

Las páginas (`src/pages`) llegan a 97,21 % de statements. Los porcentajes más bajos de funciones provienen de las páginas “contenedor” (`src/pages/Admin.jsx`, `src/pages/Register.jsx`) que solo delegan en su componente, y de `src/App.jsx`, cuya lógica se prueba a través de los flujos de la tienda y de la API.

Los archivos de arranque (`main.jsx`), configuración (`vite.config.js`), pruebas (`src/test/**`), `dist/` y `coverage/` se excluyen del cálculo porque no representan lógica de negocio ejecutable durante las pruebas.

Las pruebas verifican renderizado, props, estado, eventos, autenticación, registro de clientes, validación por campo (`required`, `autocomplete`, `aria-invalid`, `aria-describedby`), redirección por rol, navegación con React Router, enlaces activos, detalle dinámico, rutas privadas, página 404, catálogo, administración, confirmación de eliminaciones, ofertas, carrito, compras, footer informativo, video HTML5, contacto y bandeja de mensajes, persistencia, recuperación ante datos inválidos en `localStorage` y reintento de API con refresh de token.

## Capturas

Guardar las imágenes en `docs/capturas/` y mantener estas referencias:

Ejecución de pruebas (`npm test`) con 84/84 aprobadas:

![Pruebas](docs/capturas/01-npm-test.png)

Salida de cobertura en consola (`npm run coverage`):

![Cobertura consola](docs/capturas/02-coverage-consola.png)

Reporte HTML (`coverage/index.html`):

![Cobertura HTML](docs/capturas/03-coverage-html.png)

Ejecutar `npm install`, `npm test` y `npm run coverage` para generar el reporte HTML en `coverage/`.
