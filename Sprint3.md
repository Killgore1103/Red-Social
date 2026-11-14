# Sprint 3

Se mantiene una implementación sencilla, centrada en los puntos de la consigna. El trabajo continúa por pasos para poder explicar y revisar cada cambio.

## Paso 1: JWT en el backend (14/11/2026)

Se reemplazó la sesión aleatoria guardada en MongoDB por un JWT firmado con `@nestjs/jwt`. Se conservan `SesionesService`, `GuardiaSesion` y la cookie `sesionRedSocial` para aprovechar la estructura existente.

- Registro e inicio de sesión crean un JWT con `sub` (ID), `email` y `perfil` del usuario. La biblioteca agrega la fecha de emisión y el vencimiento a los 15 minutos.
- El navegador recibe el JWT en una cookie HttpOnly, SameSite=Lax y Secure en producción. No hace falta leer ni guardar el token desde Angular.
- `GuardiaSesion` llama a `SesionesService.obtenerUsuario()`, que lee la cookie y valida la firma y el vencimiento. Una cookie ausente, inventada o vencida devuelve 401.
- `POST /autenticacion/autorizar` usa la guardia y devuelve los datos del usuario sin contraseña.
- `POST /autenticacion/refrescar` usa la guardia y emite otra cookie con la misma identidad y rol, con 15 minutos nuevos. No se copian las fechas del JWT anterior; la biblioteca genera fechas nuevas. Un token vencido no se puede refrescar.
- `GET /autenticacion/mi-perfil` se conserva para las pantallas existentes.
- Se eliminó `sesion.schema.ts` y su registro en el módulo. Ya no se consulta ni se escribe la colección sesiones. No se borraron documentos existentes de la base.

Los JWT anteriores a un refresco siguen siendo válidos hasta su vencimiento. No se agregó una lista de revocación ni otro token de renovación: la consigna pide renovar el JWT vigente.

### Archivos

- `backend/src/autenticacion/autenticacion.module.ts`: configura JwtModule y vencimiento.
- `backend/src/autenticacion/sesiones.service.ts`: genera y verifica JWT y envía cookies.
- `backend/src/autenticacion/autenticacion.controller.ts`: emite cookies en login/registro y agrega autorizar/refrescar.
- `backend/src/autenticacion/solicitante.interface.ts`: incluye el perfil en la identidad.
- `backend/src/autenticacion/sesiones.spec.ts`: pruebas HTTP de cookies, firma, vencimiento, autorización y renovación.

### Configuración

La variable `JWT_SECRET` contiene la clave de firma. Se agregó un valor aleatorio al `.env` local sin mostrarlo ni incluirlo en el código. **Antes de desplegar, configurar JWT_SECRET también en las variables del backend en Vercel** y redesplegar. Todas las instancias necesitan la misma clave para validar los tokens. Si falta, el backend informa que debe configurarse.

Las cookies antiguas con identificadores de sesión no son JWT y dejarán de funcionar con este cambio; se debe iniciar sesión nuevamente.

### Validación

`npm.cmd run build` y `npm.cmd test -- --reporter=dot`: compilación correcta y 80 pruebas aprobadas. Se comprobó la persistencia de acceso con JWT al reiniciar el backend junto con las fotos y publicaciones. No se publicó este cambio en Vercel.

## Próximos pasos

1. Pantalla inicial con spinner que consulte autorizar; envío al listado o al login según el resultado.
2. Manejo común de 401 y contador: aviso a los 10 minutos, modal para extender cuando quedan 5 minutos y llamada a refrescar si se acepta.
3. Endpoints para agregar, listar por páginas y editar comentarios propios, con fecha y marca modificado.
4. Pantalla de una publicación, comentarios con Cargar más y edición del propio comentario.

No se implementan requisitos del sprint 4 ni posteriores.

Referencia técnica: [integración JWT de NestJS](https://github.com/nestjs/jwt).
