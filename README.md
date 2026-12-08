# AquaCancha — Módulo de Reservas de Canchas Deportivas

Sistema web académico para gestionar reservas de canchas deportivas. Los clientes pueden consultar disponibilidad, reservar, subir un comprobante de pago y descargar el detalle en PDF. Los empleados pueden administrar canchas, precios y horarios, además de aprobar o rechazar los comprobantes de pago.

> **Guía para la docente:** este documento contiene todo lo necesario para instalar y ejecutar el proyecto desde cero: programas requeridos, librerías, base de datos, variables de entorno, comandos, cuentas de prueba, flujo de uso y solución de problemas frecuentes.

---

## 1. Resumen del sistema

| Componente | Tecnología | Dirección |
| --- | --- | --- |
| Frontend | Next.js 16 + React 19 | http://localhost:3001 |
| Backend / API | NestJS 11 | http://localhost:3000/api/v1 |
| Documentación de la API | Swagger | http://localhost:3000/api/docs |
| Base de datos | PostgreSQL 16 en Docker | localhost:5432 |
| Archivos de comprobantes | Carpeta local del backend | `backend/uploads/comprobantes` |

**Importante:** el pago es simulado. El cliente sube una imagen o PDF del comprobante y el empleado lo aprueba o rechaza desde el panel. No se conecta a ninguna pasarela de pago real ni a servicios externos.

---

## 2. Inicio rápido para la docente

Si ya están instalados **Node.js** y **Docker Desktop**, estos son los pasos resumidos. La primera vez tarda más porque se descargan las dependencias y la imagen de PostgreSQL.

### Terminal 1 — Backend

```powershell
cd D:\modulo-reservas\backend
npm install
Copy-Item .env.example .env
```

Abre el archivo `backend\.env` y reemplaza su contenido por el de la sección [6.1](#61-backend-dependencias-y-archivo-env). Luego continúa:

```powershell
npm run db:start
# Espera unos segundos hasta que el contenedor esté "healthy"
npm run db:setup
npm run start:dev
```

### Terminal 2 — Frontend

```powershell
cd D:\modulo-reservas\frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Abre en el navegador: **http://localhost:3001**

### Cuentas de prueba

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Cliente | `cliente@demo.com` | `Cliente123*` |
| Empleado | `empleado@canchas.com` | `Empleado123*` |

> En CMD de Windows usa `copy` en lugar de `Copy-Item`. En macOS/Linux usa `cp`.
>
> Si ya realizaste la instalación una vez, en adelante solo necesitas:
>
> - Terminal 1: `cd backend`, `npm run db:start`, `npm run start:dev`
> - Terminal 2: `cd frontend`, `npm run dev`

---

## 3. Tecnologías y librerías que se instalan

Todas las librerías se instalan automáticamente con `npm install` dentro de cada carpeta. **No hay que instalarlas una por una** y **no es necesario instalar NestJS, Next.js ni TypeORM de forma global**.

### 3.1 Backend (`backend/package.json`)

| Librería | Versión | Uso |
| --- | --- | --- |
| `@nestjs/common` | 11.2.7 | Utilidades base de NestJS |
| `@nestjs/core` | 11.2.7 | Núcleo del framework |
| `@nestjs/platform-express` | 11.2.7 | Servidor HTTP y carga de archivos (incluye Multer) |
| `@nestjs/config` | 4.0.4 | Lectura de variables de entorno |
| `@nestjs/typeorm` | 11.0.3 | Integración de NestJS con TypeORM |
| `typeorm` | 0.3.31 | ORM y migraciones de la base de datos |
| `pg` | 8.23.1 | Controlador de PostgreSQL |
| `@nestjs/jwt` | 11.0.2 | Generación y validación de tokens JWT |
| `@nestjs/passport` | 11.0.5 | Integración de Passport con NestJS |
| `passport` | 0.7.0 | Autenticación |
| `passport-jwt` | 4.0.1 | Estrategia de autenticación con JWT |
| `bcryptjs` | 3.0.3 | Hash de contraseñas |
| `class-validator` | 0.15.1 | Validación de datos de entrada |
| `class-transformer` | 0.5.1 | Transformación de objetos y DTO |
| `@nestjs/swagger` | 11.4.7 | Documentación interactiva de la API |
| `swagger-ui-express` | 5.0.1 | Interfaz web de Swagger |
| `pdf-lib` | ^1.17.1 | Generación del PDF con el detalle de la reserva |
| `dotenv` | 17.4.1 | Carga del archivo `.env` en scripts |
| `reflect-metadata` | 0.2.2 | Metadatos requeridos por TypeORM/NestJS |
| `rxjs` | 7.8.2 | Programación reactiva usada por NestJS |

Dependencias de desarrollo del backend:

| Librería | Versión | Uso |
| --- | --- | --- |
| `@nestjs/cli` | 11.0.24 | Comandos `nest` |
| `typescript` | 5.9.3 | Lenguaje TypeScript |
| `ts-node` | 10.9.2 | Ejecución de scripts TypeScript (seed) |
| `@types/express` | 5.0.6 | Tipos de Express |
| `@types/multer` | 2.3.0 | Tipos de Multer |
| `@types/node` | 24.19.2 | Tipos de Node.js |
| `@types/passport-jwt` | 4.0.1 | Tipos de Passport JWT |
| `@types/pg` | 8.23.1 | Tipos de PostgreSQL |

### 3.2 Frontend (`frontend/package.json`)

| Librería | Versión | Uso |
| --- | --- | --- |
| `next` | 16.4.2 | Framework de React con App Router |
| `react` | 19.3.0 | Biblioteca de interfaces |
| `react-dom` | 19.3.0 | Renderizado en el navegador |
| `tailwindcss` | ^4 | Estilos de la interfaz |
| `@tailwindcss/turbopack` | ^4 | Integración de Tailwind con Turbopack |
| `typescript` | ^5 | Lenguaje TypeScript |
| `eslint` | ^9 | Análisis estático del código |
| `eslint-config-next` | 16.4.2 | Reglas de ESLint para Next.js |
| `@types/node` | ^20 | Tipos de Node.js |
| `@types/react` | ^19 | Tipos de React |
| `@types/react-dom` | ^19 | Tipos de React DOM |

El frontend no usa librerías externas de componentes ni de iconos; los estilos se hacen con Tailwind y los iconos son SVG propios.

### 3.3 Base de datos

| Componente | Versión | Uso |
| --- | --- | --- |
| PostgreSQL | 16 (`postgres:16-alpine`) | Base de datos relacional |
| Docker / Docker Compose | Cualquier versión reciente | Levantar PostgreSQL sin instalarlo manualmente |

---

## 4. Requisitos previos

Antes de ejecutar el proyecto, verifica que estén instalados:

1. **Node.js 20.11 o superior** (se recomienda Node.js 22 LTS o 24).
   - Next.js 16 requiere como mínimo Node.js 20.9.
   - NestJS 11 requiere Node.js 20.11.1+, 22 o superior.
   - npm se instala junto con Node.js.
2. **Docker Desktop** (recomendado) con Docker Compose.
   - En Windows se recomienda tener WSL 2 habilitado, que Docker Desktop configura durante la instalación.
   - Alternativa: PostgreSQL 16 instalado localmente (ver sección 6.5).
3. **Los puertos 3000, 3001 y 5432 libres.**
   - 3000: backend.
   - 3001: frontend.
   - 5432: PostgreSQL.
4. **Conexión a Internet la primera vez**, para descargar dependencias de npm y la imagen de PostgreSQL.
5. Un navegador moderno (Chrome, Edge, Firefox o similar).

Descargas oficiales:

| Programa | Enlace |
| --- | --- |
| Node.js LTS | https://nodejs.org/ |
| Docker Desktop | https://www.docker.com/products/docker-desktop/ |
| PostgreSQL (solo si no se usa Docker) | https://www.postgresql.org/download/ |

Comandos para comprobar las versiones en PowerShell:

```powershell
node -v
npm -v
docker --version
docker compose version
```

No es necesario instalar NestJS CLI ni Next.js CLI de forma global: los comandos se ejecutan con las dependencias locales que instala `npm install`.

---

## 5. Estructura del proyecto

```text
modulo-reservas/
├─ backend/
│  ├─ src/
│  │  ├─ auth/          # Registro, login, JWT y roles
│  │  ├─ canchas/       # Canchas y horarios
│  │  ├─ reservas/      # Reservas, disponibilidad y PDF
│  │  ├─ pagos/         # Comprobantes y verificación de pagos
│  │  ├─ database/      # Entidades, migraciones y seed
│  │  └─ common/        # Enums, guards, filtros y utilidades
│  ├─ uploads/
│  │  └─ comprobantes/  # Archivos subidos por los clientes
│  ├─ docker-compose.yml
│  ├─ .env.example      # Plantilla de variables del backend
│  └─ package.json
├─ frontend/
│  ├─ src/
│  │  ├─ app/           # Páginas (App Router)
│  │  ├─ components/    # Componentes de la interfaz
│  │  └─ lib/           # Cliente de API, tipos y sesión
│  ├─ .env.example      # Plantilla de variables del frontend
│  └─ package.json
└─ README.md
```

Rutas principales del frontend:

| Ruta | Acceso | Descripción |
| --- | --- | --- |
| `/` | Público | Página de inicio |
| `/login` | Público | Inicio de sesión |
| `/registro` | Público | Registro de nuevos clientes |
| `/canchas` | Cliente | Listado de canchas |
| `/canchas/[id]` | Cliente | Consulta de disponibilidad y reserva |
| `/mis-reservas` | Cliente | Historial, comprobantes, cancelación y PDF |
| `/empleado` | Empleado | Panel de pagos y reservas |
| `/empleado/canchas` | Empleado | Gestión de canchas, precios y horarios |

---

## 6. Instalación y ejecución detallada

Todos los comandos deben ejecutarse en la carpeta indicada. El proyecto tiene **dos proyectos npm independientes** (`backend` y `frontend`), por lo que `npm install` debe ejecutarse en ambos.

> Los ejemplos usan PowerShell en Windows. En CMD cambia `Copy-Item` por `copy`; en macOS/Linux cambia `cd D:\...` por la ruta correspondiente y `Copy-Item` por `cp`.
>
> Si el proyecto se copia en otra ruta, reemplaza `D:\modulo-reservas` por la ruta real en todos los comandos. Ejecuta los comandos en orden y espera a que termine cada uno antes de continuar.

### 6.1 Backend: dependencias y archivo `.env`

```powershell
cd D:\modulo-reservas\backend
npm install
Copy-Item .env.example .env
```

Abre `backend\.env` y usa estos valores recomendados para trabajar con Docker:

```env
PORT=3000
CORS_ORIGIN=http://localhost:3001

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=reservas
DB_PASSWORD=reservas
DB_DATABASE=reservas
DB_SSL=false

JWT_SECRET=clave_local_para_desarrollo_2026
JWT_EXPIRES_IN=1d

UPLOAD_DIR=uploads/comprobantes
```

Notas importantes:

- El archivo `.env` **no viene incluido** en el repositorio por seguridad; hay que crearlo a partir de `.env.example`.
- `JWT_SECRET` es obligatorio. Si falta, el backend no inicia. Para pruebas locales puede ser un texto simple; si el proyecto se publica, debe cambiarse por una clave larga y privada.
- `DB_USERNAME`, `DB_PASSWORD` y `DB_DATABASE` son las credenciales de **PostgreSQL**, no las cuentas de la aplicación.
- Docker Compose lee automáticamente este mismo archivo `.env`. Si cambias las credenciales de la base, el contenedor las usará **solo la primera vez** que se cree. Si el contenedor ya existe con otras credenciales, hay que recrear el volumen (ver sección 12).
- `UPLOAD_DIR` es la carpeta donde se guardan los comprobantes. Si es una ruta relativa, se resuelve desde la carpeta desde la que se ejecuta el backend. Por eso conviene ejecutar siempre `npm run start:dev` desde `backend`. La carpeta se crea automáticamente al subir el primer comprobante.

> Si prefieres conservar los valores de `.env.example` (`DB_USERNAME=postgres`, `DB_PASSWORD=pon_tu_contra`), también funciona siempre que el archivo `.env` exista antes de ejecutar `npm run db:start`. Lo importante es que las credenciales del backend y las del contenedor coincidan.

### 6.2 Base de datos con Docker

Desde `backend`:

```powershell
npm run db:start
```

Esto ejecuta `docker compose up -d db` y crea el contenedor `reservas-postgres` con PostgreSQL 16. La primera vez descarga la imagen.

Comprueba que esté listo:

```powershell
docker compose ps
```

Debe aparecer el contenedor como `healthy` o `running`. Si acaba de iniciar, espera unos segundos.

Luego crea las tablas y carga los datos de prueba:

```powershell
npm run db:setup
```

Este comando hace dos cosas:

1. `npm run migration:run`: ejecuta la migración inicial y crea las tablas, relaciones, índices y tipos enumerados.
2. `npm run seed`: crea o actualiza los usuarios de prueba, las 14 canchas y sus horarios.

> El backend usa `synchronize: false`: las tablas se crean únicamente con las migraciones. No esperes que TypeORM las genere automáticamente al iniciar.
>
> El seed no crea reservas ni pagos de ejemplo; esos se generan desde la interfaz.

Datos que crea el seed:

- 14 canchas de fútbol 5, 7 y 8, con precios entre 35 y 100 por hora.
- Horarios de 08:00 a 22:00 para los 7 días de la semana en cada cancha.
- Usuario empleado: `empleado@canchas.com` / `Empleado123*`.
- Usuario cliente: `cliente@demo.com` / `Cliente123*`.

> Si `npm run db:setup` falla con un error de conexión justo después de `db:start`, espera unos segundos y vuelve a ejecutarlo. PostgreSQL puede tardar en aceptar conexiones.
>
> El seed es idempotente: se puede ejecutar varias veces sin duplicar los usuarios ni las canchas de prueba.

### 6.3 Ejecutar el backend

Desde `backend`, con la base de datos activa:

```powershell
npm run start:dev
```

El backend queda disponible en:

- API: **http://localhost:3000/api/v1**
- Swagger: **http://localhost:3000/api/docs**

Deja esta terminal abierta. Para detener el servidor, presiona `Ctrl + C`.

Si el backend inicia correctamente, verás mensajes similares a:

```text
API disponible en http://localhost:3000/api/v1
Documentacion disponible en http://localhost:3000/api/docs
```

### 6.4 Ejecutar el frontend

Abre **otra** terminal:

```powershell
cd D:\modulo-reservas\frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

El frontend queda disponible en **http://localhost:3001**.

El archivo `frontend\.env.local` debe contener:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
```

Notas:

- La URL debe incluir el prefijo `/api/v1` y no debe terminar en barra.
- Si cambias `.env.local`, detén el frontend con `Ctrl + C` y vuelve a ejecutar `npm run dev`.
- El frontend y el backend deben estar ejecutándose al mismo tiempo.

### 6.5 Alternativa sin Docker: PostgreSQL local

Si no se puede usar Docker, se puede instalar PostgreSQL 16 directamente:

1. Instala PostgreSQL 16 y pgAdmin (o usa la consola `psql`).
2. Crea una base de datos llamada `reservas`.
3. Asegúrate de que el usuario y la contraseña de PostgreSQL coincidan con los valores de `backend\.env` (`DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`, `DB_PORT`).
4. Verifica que el servicio de PostgreSQL esté iniciado.
5. Desde `backend`, ejecuta:

```powershell
npm run db:setup
```

No ejecutes `npm run db:start` en este caso, porque ese comando levanta el contenedor de Docker.

La migración crea la extensión `uuid-ossp`. Si el usuario de la base no tiene permisos para crearla, ejecuta una vez como superusuario:

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

Si PostgreSQL local ya está usando el puerto 5432 y también quieres usar Docker, cambia `DB_PORT` a otro valor, por ejemplo `5433`, y ajusta el `.env` del backend. No deben estar activos dos PostgreSQL en el mismo puerto.

---

## 7. Variables de entorno

### 7.1 Backend (`backend/.env`)

| Variable | Valor recomendado | Descripción |
| --- | --- | --- |
| `PORT` | `3000` | Puerto del backend |
| `CORS_ORIGIN` | `http://localhost:3001` | Origen permitido para el frontend (sin barra final) |
| `DB_HOST` | `localhost` | Host de PostgreSQL |
| `DB_PORT` | `5432` | Puerto de PostgreSQL |
| `DB_USERNAME` | `reservas` | Usuario de PostgreSQL |
| `DB_PASSWORD` | `reservas` | Contraseña de PostgreSQL |
| `DB_DATABASE` | `reservas` | Nombre de la base de datos |
| `DB_SSL` | `false` | `true` solo si el proveedor de PostgreSQL exige SSL |
| `JWT_SECRET` | Texto largo y privado | Clave para firmar los tokens de sesión. **Obligatoria** |
| `JWT_EXPIRES_IN` | `1d` | Duración del token (1 día) |
| `UPLOAD_DIR` | `uploads/comprobantes` | Carpeta de comprobantes subidos |

### 7.2 Frontend (`frontend/.env.local`)

| Variable | Valor recomendado | Descripción |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000/api/v1` | URL base del backend, incluyendo `/api/v1` |

`NEXT_PUBLIC_*` se incluye en el código que se envía al navegador, así que **nunca** debe contener contraseñas ni secretos.

### 7.3 Orden correcto de configuración

1. Crear `backend/.env`.
2. Iniciar la base de datos (`npm run db:start`).
3. Ejecutar migraciones y seed (`npm run db:setup`).
4. Iniciar el backend (`npm run start:dev`).
5. Crear `frontend/.env.local`.
6. Iniciar el frontend (`npm run dev`).

Si se cambia cualquier variable de entorno, hay que reiniciar el proceso correspondiente.

---

## 8. Uso de la aplicación

### 8.1 Roles

| Rol | Cómo se obtiene | Permisos principales |
| --- | --- | --- |
| `CLIENTE` | Registro público o cuenta demo | Ver canchas, reservar, subir comprobantes, cancelar, consultar sus reservas y descargar PDF |
| `EMPLEADO` | Solo mediante el seed | Ver pagos pendientes, aprobar/rechazar comprobantes, ver todas las reservas, gestionar canchas y horarios |

El formulario de registro público **siempre crea usuarios `CLIENTE`**. No hay pantalla para crear empleados; el empleado de prueba viene incluido en el seed.

### 8.2 Flujo del cliente

1. Entrar a http://localhost:3001.
2. Iniciar sesión con `cliente@demo.com` / `Cliente123*` o registrarse.
3. Ir a **Canchas**.
4. Elegir una cancha.
5. Seleccionar una fecha de hoy en adelante y consultar la disponibilidad.
6. Elegir la hora de inicio, la duración y confirmar la reserva.
7. Ir a **Mis reservas**.
8. Subir el comprobante de pago (JPG, JPEG, PNG, WEBP o PDF, máximo 5 MB) y, opcionalmente, una referencia.
9. Esperar a que el empleado verifique el pago.
10. Si el pago es aprobado, la reserva queda **ACEPTADA** y se habilita el detalle y la descarga del PDF.
11. Si el pago es rechazado, se puede subir un nuevo comprobante o cancelar la reserva.

### 8.3 Flujo del empleado

1. Iniciar sesión con `empleado@canchas.com` / `Empleado123*`.
2. Entrar al **Panel de empleado**.
3. Revisar los pagos pendientes y abrir el comprobante.
4. Aprobar o rechazar el pago, opcionalmente con una observación.
5. Consultar todas las reservas y filtrarlas por estado, fecha o cancha.
6. Entrar a **Gestionar canchas** para crear canchas, cambiar precios, activar/desactivar canchas y administrar horarios.

### 8.4 Estados de una reserva

| Estado | Significado |
| --- | --- |
| `PENDIENTE_PAGO` | Reserva creada, todavía sin comprobante |
| `PENDIENTE` | Comprobante subido, pendiente de revisión por el empleado |
| `ACEPTADO` | Pago aprobado; el detalle y el PDF están disponibles |
| `RECHAZADO` | Comprobante rechazado; se puede subir otro o cancelar |
| `CANCELADO` | Reserva cancelada por el cliente; libera el horario |

### 8.5 Estados de un pago

| Estado | Significado |
| --- | --- |
| `PENDIENTE` | Esperando revisión del empleado |
| `APROBADO` | Pago aceptado; la reserva pasa a `ACEPTADO` |
| `RECHAZADO` | Pago rechazado, cancelado o cerrado al aprobarse otro comprobante |

### 8.6 Reglas de negocio

- No se puede reservar en una fecha pasada.
- Si la reserva es para el día actual, la hora de inicio debe ser posterior a la hora actual.
- La reserva debe estar dentro de un horario activo de la cancha. El seed configura 08:00–22:00 todos los días.
- No se permiten reservas superpuestas para la misma cancha y fecha en estados que ocupan el horario: `PENDIENTE_PAGO`, `PENDIENTE` y `ACEPTADO`.
- El total se calcula con el precio por hora de la cancha y la duración elegida.
- Solo el cliente dueño de la reserva puede subir el comprobante o cancelarla.
- El empleado puede consultar todas las reservas y verificar los pagos.
- El detalle en PDF solo se genera cuando el pago fue aprobado.
- Los formatos de comprobante aceptados son JPG, JPEG, PNG, WEBP y PDF, con un máximo de 5 MB.
- El registro público solo crea usuarios con rol `CLIENTE`.

### 8.7 Recomendación para la demostración

Para probar los dos roles al mismo tiempo, usa **dos perfiles de navegador distintos** o una ventana normal y otra de incógnito. La sesión se guarda en `localStorage`, por lo que dos pestañas del mismo perfil comparten el mismo usuario.

La aplicación no tiene actualización en tiempo real: cuando el empleado aprueba un pago, el cliente debe refrescar la página o volver a entrar a **Mis reservas** para ver el cambio.

---

## 9. API y Swagger

La API tiene el prefijo global `/api/v1`. Swagger está disponible en:

**http://localhost:3000/api/docs**

Salvo el registro y el login, todos los endpoints requieren un token JWT en la cabecera:

```http
Authorization: Bearer <accessToken>
```

En Swagger, después de hacer login, copia el `accessToken` de la respuesta y usa el botón **Authorize**.

Las rutas de la siguiente tabla son relativas a `http://localhost:3000/api/v1`.

### 9.1 Endpoints principales

| Método | Ruta | Rol | Descripción |
| --- | --- | --- | --- |
| `POST` | `/auth/registro` | Público | Registrar un cliente y devolver su token |
| `POST` | `/auth/login` | Público | Iniciar sesión |
| `GET` | `/auth/perfil` | Autenticado | Consultar el usuario del token |
| `GET` | `/canchas` | Autenticado | Listar canchas |
| `GET` | `/canchas/:id` | Autenticado | Consultar una cancha |
| `POST` | `/canchas` | `EMPLEADO` | Crear una cancha |
| `PATCH` | `/canchas/:id` | `EMPLEADO` | Actualizar una cancha |
| `GET` | `/canchas/:id/horarios` | Autenticado | Listar horarios de una cancha |
| `POST` | `/canchas/:id/horarios` | `EMPLEADO` | Crear un horario |
| `DELETE` | `/canchas/:canchaId/horarios/:horarioId` | `EMPLEADO` | Eliminar un horario |
| `GET` | `/reservas/disponibilidad?canchaId=...&fecha=YYYY-MM-DD` | Autenticado | Consultar disponibilidad |
| `POST` | `/reservas` | `CLIENTE` | Crear una reserva |
| `GET` | `/reservas/mis-reservas` | `CLIENTE` | Listar las reservas propias |
| `GET` | `/reservas` | `EMPLEADO` | Listar todas las reservas (filtros `estado`, `fecha`, `canchaId`) |
| `GET` | `/reservas/:id` | Dueño o `EMPLEADO` | Consultar una reserva |
| `PATCH` | `/reservas/:id/cancelar` | `CLIENTE` | Cancelar una reserva propia |
| `GET` | `/reservas/:id/detalle` | Dueño o `EMPLEADO` | Ver el detalle (solo si el pago fue aprobado) |
| `GET` | `/reservas/:id/detalle/pdf` | Dueño o `EMPLEADO` | Descargar el PDF (solo si el pago fue aprobado) |
| `POST` | `/reservas/:id/comprobante` | `CLIENTE` | Subir comprobante (`multipart/form-data`, campo `comprobante`; `referencia` opcional) |
| `GET` | `/pagos/pendientes` | `EMPLEADO` | Listar pagos pendientes |
| `PATCH` | `/pagos/:id/verificar` | `EMPLEADO` | Aprobar o rechazar un pago |
| `GET` | `/pagos/:id/comprobante` | Dueño o `EMPLEADO` | Descargar el archivo del comprobante |

### 9.2 Ejemplo de login

Petición:

```http
POST http://localhost:3000/api/v1/auth/login
Content-Type: application/json
```

```json
{
  "email": "cliente@demo.com",
  "password": "Cliente123*"
}
```

Respuesta (resumida):

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "tokenType": "Bearer",
  "usuario": {
    "id": "uuid",
    "nombre": "Cliente de prueba",
    "email": "cliente@demo.com",
    "rol": "CLIENTE"
  }
}
```

### 9.3 Ejemplo de verificación de pago

```http
PATCH http://localhost:3000/api/v1/pagos/{pagoId}/verificar
Authorization: Bearer <token de empleado>
Content-Type: application/json
```

```json
{
  "aprobado": true,
  "observacion": "Comprobante validado correctamente"
}
```

Para rechazar, enviar `"aprobado": false` y, opcionalmente, una observación.

---

## 10. Comandos disponibles

### 10.1 Backend

Ejecutar desde `backend`:

| Comando | Descripción |
| --- | --- |
| `npm run start:dev` | Inicia el backend en modo desarrollo con recarga automática |
| `npm run start` | Inicia el backend sin modo watch |
| `npm run build` | Compila el backend a `dist/` |
| `npm run start:prod` | Ejecuta la versión compilada (`dist/main`) |
| `npm run db:start` | Levanta PostgreSQL con Docker |
| `npm run db:stop` | Detiene el contenedor de PostgreSQL sin borrar los datos |
| `npm run db:setup` | Ejecuta migraciones y luego el seed |
| `npm run migration:run` | Ejecuta las migraciones pendientes |
| `npm run migration:generate` | Genera una migración a partir de los cambios de entidades |
| `npm run migration:revert` | Revierte la última migración |
| `npm run seed` | Carga o actualiza los datos de prueba |
| `npm run typeorm` | Ejecuta TypeORM CLI con los argumentos indicados |

### 10.2 Frontend

Ejecutar desde `frontend`:

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia Next.js en desarrollo en el puerto 3001 |
| `npm run build` | Compila la aplicación para producción |
| `npm run start` | Sirve la aplicación compilada en el puerto 3001 |
| `npm run lint` | Ejecuta ESLint |
| `npm run typecheck` | Verifica los tipos de TypeScript sin generar archivos |

### 10.3 Docker

Ejecutar desde `backend`:

| Comando | Descripción |
| --- | --- |
| `docker compose ps` | Ver el estado del contenedor |
| `docker compose logs -f db` | Ver los logs de PostgreSQL |
| `docker compose stop db` | Detener el contenedor |
| `docker compose down` | Detener y eliminar el contenedor (conserva los datos) |
| `docker compose down -v` | Detener, eliminar el contenedor y **borrar los datos** |

---

## 11. Ejecución en modo producción (opcional)

Para la entrega académica normalmente basta con el modo desarrollo. Si se quiere ejecutar en modo producción:

### Backend

```powershell
cd D:\modulo-reservas\backend
npm run build
npm run start:prod
```

### Frontend

```powershell
cd D:\modulo-reservas\frontend
npm run build
npm run start
```

Consideraciones:

- El frontend sigue usando el puerto 3001.
- `NEXT_PUBLIC_API_URL` se incorpora al momento de compilar el frontend; si cambia la URL del backend, hay que volver a ejecutar `npm run build`.
- En producción, cambia `JWT_SECRET` por una clave segura y ajusta `CORS_ORIGIN` al dominio real del frontend.
- Si PostgreSQL está en un servicio en la nube, configura `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` y `DB_SSL=true` según corresponda.
- La carpeta `backend/uploads/comprobantes` debe persistir entre reinicios. No la elimines si quieres conservar los comprobantes.

---

## 12. Solución de problemas frecuentes

| Problema | Causa probable | Solución |
| --- | --- | --- |
| `node` o `npm` no se reconoce como comando | Node.js no está instalado o la terminal es antigua | Instala Node.js 22 LTS o superior y abre una terminal nueva |
| `npm.ps1 cannot be loaded because running scripts is disabled` | Política de ejecución de PowerShell | Usa `npm.cmd install`, `npm.cmd run dev`, etc., o ejecuta `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` y abre una terminal nueva |
| `docker` no se reconoce | Docker Desktop no está instalado o no está en el PATH | Instala Docker Desktop y reinicia la terminal |
| `failed to connect to the docker API` | Docker Desktop está cerrado o aún iniciando | Abre Docker Desktop, espera a que el motor esté activo y vuelve a intentar |
| El contenedor de PostgreSQL no inicia o da error de imagen | Docker Desktop está en modo Windows containers | Cambia a **Switch to Linux containers** en Docker Desktop y vuelve a ejecutar `npm run db:start` |
| `port is already allocated` o `address already in use` en 5432 | Ya hay un PostgreSQL local usando el puerto | Detén el servicio local o cambia `DB_PORT=5433` en `backend/.env`; luego recrea el contenedor si es necesario |
| `password authentication failed for user ...` | El volumen de Docker fue creado con otras credenciales | Ejecuta `docker compose down -v`, luego `npm run db:start` y `npm run db:setup`. **Esto borra los datos** |
| `ECONNREFUSED 127.0.0.1:5432` | La base de datos no está iniciada o el puerto/host no coinciden | Ejecuta `npm run db:start`, revisa `docker compose ps` y verifica `DB_HOST`/`DB_PORT` |
| `relation ... does not exist` o faltan tablas | No se ejecutaron las migraciones | Ejecuta `npm run db:setup` o `npm run migration:run` |
| El backend no inicia y menciona `JWT_SECRET` | Falta el archivo `.env` o la variable `JWT_SECRET` | Crea `backend/.env` a partir de `.env.example` y define `JWT_SECRET` |
| El frontend muestra “No se pudo conectar con el servidor” | El backend no está activo o la URL es incorrecta | Verifica que `npm run start:dev` esté corriendo y que `NEXT_PUBLIC_API_URL` sea `http://localhost:3000/api/v1` |
| La API responde 404 | Falta el prefijo `/api/v1` en `NEXT_PUBLIC_API_URL` | Corrige la URL, reinicia el frontend y verifica que Swagger abra en `/api/docs` |
| El login devuelve 401 | Credenciales incorrectas o seed no ejecutado | Usa las cuentas demo exactas o ejecuta `npm run seed` |
| No aparecen horarios disponibles | Fecha pasada, cancha sin horario o fuera del rango configurado | Elige una fecha de hoy en adelante y revisa los horarios desde el panel del empleado |
| Error de CORS en la consola del navegador | `CORS_ORIGIN` no coincide con la URL del frontend | Usa exactamente `http://localhost:3001` y no mezcles `localhost` con `127.0.0.1` |
| El puerto 3000 o 3001 está ocupado | Hay otro proceso usando el puerto | Cierra el proceso anterior o cambia el puerto y actualiza `CORS_ORIGIN`/`NEXT_PUBLIC_API_URL` |
| El comprobante no se sube | Formato no permitido o archivo mayor a 5 MB | Usa JPG, JPEG, PNG, WEBP o PDF de máximo 5 MB |
| El detalle o el PDF no están disponibles | El pago aún no fue aprobado | El empleado debe aprobar el comprobante primero |
| El panel del empleado está vacío | No hay pagos pendientes | Primero sube un comprobante con el usuario cliente |
| Los cambios de `.env` no se aplican | El proceso no se reinició | Detén y vuelve a iniciar backend/frontend |
| `npm install` muestra advertencias de peer dependencies | Versiones de dependencias | Usa Node.js 22 LTS; si la instalación termina, generalmente se puede continuar |
| No se ve la imagen o los estilos del frontend | El frontend no compiló correctamente | Detén `npm run dev`, borra `frontend/.next` y vuelve a iniciar |

---

## 13. Detener la aplicación y reiniciar datos

### Detener los servidores

- Backend: `Ctrl + C` en su terminal.
- Frontend: `Ctrl + C` en su terminal.
- Base de datos: desde `backend`, `npm run db:stop` (conserva los datos).

### Reiniciar la base de datos desde cero

Desde `backend`:

```powershell
docker compose down -v
npm run db:start
npm run db:setup
```

Esto elimina el contenedor y el volumen de PostgreSQL, por lo que **se borran todas las reservas, pagos y usuarios creados**. Después se vuelven a crear las tablas y los datos de prueba.

Si también quieres borrar los comprobantes subidos:

```powershell
Remove-Item -Recurse -Force .\uploads\comprobantes\* -ErrorAction SilentlyContinue
```

> Ten en cuenta que al borrar la base de datos se pierden las referencias a esos archivos, aunque los archivos físicos sigan existiendo.

### Conservar los datos

- `npm run db:stop` detiene PostgreSQL sin borrar el volumen.
- `docker compose down` elimina el contenedor pero conserva el volumen de datos (definido como `reservas_pgdata`; Docker lo nombra `backend_reservas_pgdata`).
- Solo `docker compose down -v` borra el volumen y los datos.

---

## 14. Checklist de verificación para la docente

Marca cada punto después de ejecutar el proyecto:

- [ ] `node -v` y `npm -v` funcionan.
- [ ] Docker Desktop está iniciado y `docker compose ps` muestra el contenedor de PostgreSQL.
- [ ] Existe `backend/.env` con `JWT_SECRET` y las credenciales de la base.
- [ ] `npm install` se ejecutó en `backend` y en `frontend`.
- [ ] `npm run db:setup` terminó sin errores.
- [ ] El backend está activo en http://localhost:3000/api/v1.
- [ ] Swagger abre en http://localhost:3000/api/docs.
- [ ] El frontend abre en http://localhost:3001.
- [ ] El login del cliente `cliente@demo.com` / `Cliente123*` funciona.
- [ ] El login del empleado `empleado@canchas.com` / `Empleado123*` funciona.
- [ ] El cliente puede crear una reserva.
- [ ] El cliente puede subir un comprobante.
- [ ] El empleado puede aprobar o rechazar el pago.
- [ ] Al aprobar el pago, el cliente puede ver el detalle y descargar el PDF.
- [ ] El empleado puede modificar una cancha o un horario.

### Flujo mínimo recomendado para la demostración

1. Abrir el frontend y entrar como cliente.
2. Crear una reserva para una fecha futura.
3. Subir un comprobante.
4. Abrir una ventana de incógnito y entrar como empleado.
5. Aprobar el pago desde el panel del empleado.
6. Volver a la ventana del cliente, refrescar **Mis reservas** y comprobar que la reserva está aceptada.
7. Descargar el PDF del detalle.
8. En la ventana del empleado, entrar a **Gestionar canchas** y cambiar un precio o un horario.

---

## 15. Notas finales

- El proyecto no incluye una pasarela de pago real: la verificación es manual por parte del empleado.
- No hay una suite de pruebas automatizadas incluida; la validación se realiza mediante el flujo funcional descrito.
- Las carpetas `node_modules`, `.next`, `dist` y los archivos `.env`/`.env.local` no forman parte del código fuente y se generan al instalar o ejecutar.
- Si se comparte el proyecto, no es necesario copiar `node_modules`; basta con copiar el código y ejecutar `npm install` en `backend` y `frontend`.
- Los datos de PostgreSQL se guardan en el volumen de Docker definido como `reservas_pgdata` (Docker lo nombra `backend_reservas_pgdata`).
- Los comprobantes se guardan en `backend/uploads/comprobantes` y no se suben a Git.
- Para ejecutar el proyecto en otra computadora, se deben repetir los pasos de instalación de Node.js, Docker, dependencias y archivos `.env`.
