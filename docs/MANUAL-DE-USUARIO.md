# Manual de usuario — CAOS Skate Store

Este manual describe cómo usar la tienda desde el navegador. No requiere conocimientos técnicos.

## 1. Acceso al sitio

Abre la aplicación en:

- Desarrollo local: `http://localhost:5173`
- Producción: `https://streetwear-react.vercel.app`

La portada muestra el carrusel urbano, los productos destacados y un video de la marca. Desde el menú superior puedes ir a **Inicio**, **Productos**, **Categorías**, **Ofertas** y **Contacto**.

En pantallas pequeñas el menú se pliega en un botón de hamburguesa (☰).

## 2. Navegar y buscar productos

1. Pulsa **Productos** en el menú.
2. Usa el buscador para filtrar por nombre.
3. Usa los botones de categoría para filtrar (Ropa, Tablas, Accesorios, Calzado).
4. Pulsa el nombre o la imagen de un producto para ver su detalle en `/productos/:id`.

## 3. Carrito de compras

1. En una tarjeta de producto pulsa **Agregar al carrito**.
2. El contador del carrito (🛒) aumenta en el menú.
3. Pulsa el ícono del carrito para abrir `/carrito`.
4. Puedes cambiar la cantidad y eliminar productos (se pide confirmación).
5. Revisa el total y pulsa **Continuar al pago**.

El carrito se conserva aunque cierres el navegador (se guarda en `localStorage`).

## 4. Crear una cuenta

> El registro requiere que la tienda esté conectada a la API. En modo demo local el botón aparece deshabilitado.

1. En el menú pulsa **Ingresar** y luego **Crear una cuenta**, o entra directo a `/registro`.
2. Completa:
   - **Nombre completo**
   - **Correo electrónico**
   - **Contraseña** (mínimo 8 caracteres)
   - **Repite la contraseña**
3. Pulsa **Crear cuenta**.

Si algún campo está mal, verás el mensaje debajo del campo correspondiente. Si el correo ya existe, se muestra el aviso en el campo de correo. Al crear la cuenta se inicia sesión automáticamente y te lleva a **Mi cuenta**.

## 5. Iniciar sesión

1. Pulsa **Ingresar**.
2. Escribe tu correo y contraseña.
3. Pulsa **Ingresar**.

Después del login el sistema te lleva según tu rol:

| Rol | Destino |
| --- | --- |
| Administrador | `/admin` |
| Empleado | `/pedidos` |
| Cliente | `/mi-cuenta` |

Si llegaste a una página protegida antes de iniciar sesión, vuelves a ella solo si corresponde a tu rol.

### Cuentas demo (modo local)

| Perfil | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@caos.cl | CAOS2026! |
| Empleado | empleado@caos.cl | CAOS2026! |
| Cliente | cliente@caos.cl | CAOS2026! |

## 6. Comprar (cliente)

1. Agrega productos al carrito.
2. Pulsa **Continuar al pago**.
3. Completa **Nombre completo**, **Correo electrónico** y **Dirección de envío**.
4. Elige el **Tipo de entrega** (normal o express).
5. Pulsa **Pagar y confirmar compra**.

Si falta un dato o el correo no es válido, verás el error en el campo. Al confirmar se crea el pedido, se descuenta stock y se muestra la pantalla de resultado.

> La tienda no cobra realmente: el checkout registra el pedido, no procesa pagos.

## 7. Mi cuenta (cliente)

En `/mi-cuenta` el cliente ve el historial de sus pedidos con estado, fecha y total.

## 8. Panel de pedidos (empleado)

En `/pedidos` el empleado:

1. Ve la lista de pedidos.
2. Cambia el estado de un pedido (por ejemplo: Pendiente, En preparación, Enviado, Entregado).
3. El cambio se guarda en la base de datos mediante la API.

## 9. Panel de administración (administrador)

En `/admin` el administrador puede:

- **Crear** un producto con nombre, categoría, precio, stock, ruta de imagen y opción de destacado.
- **Editar** un producto existente.
- **Eliminar** un producto (con confirmación).
- Marcar productos como **destacados** para que aparezcan en ofertas.
- Abrir la **bandeja de mensajes de contacto**.

Los campos se validan: si el nombre está vacío, el precio es cero o el stock es negativo, verás el error bajo el campo.

## 10. Contacto

1. Entra a **Contacto** desde el menú o el footer.
2. Completa **Nombre**, **Correo** y **Mensaje**.
3. Pulsa **Enviar mensaje**.

Si algún campo falta o el correo no es válido, se marca en rojo con su mensaje. Al enviar correctamente aparece una confirmación. El administrador puede leer los mensajes en la bandeja de contacto.

## 11. Errores frecuentes

| Situación | Qué hacer |
| --- | --- |
| «El correo o la contraseña no son correctos» | Revisa mayúsculas y contraseña; si no tienes cuenta, regístrate |
| «El correo ya está registrado» | Inicia sesión o usa otro correo |
| «Completa todos los datos obligatorios» | Revisa los campos marcados en rojo |
| «No pudimos conectar con la tienda» | Espera unos segundos y recarga; el backend puede estar iniciando |
| El registro está deshabilitado | La tienda está en modo demo local sin API; usa una cuenta demo |

## 12. Cerrar sesión

En el menú, abre el panel de tu rol y usa la opción de cerrar sesión. La sesión también se cierra automáticamente si el token deja de ser válido.
