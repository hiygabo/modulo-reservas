# AquaCancha Frontend

Interfaz web para el módulo de reservas de canchas deportivas. Consume la API NestJS/PostgreSQL ubicada en la carpeta padre.

## Funcionalidades

- Registro e inicio de sesión con roles `CLIENTE` y `EMPLEADO`.
- Listado de canchas y consulta de disponibilidad por fecha.
- Reservas con selección de duración y cálculo del total.
- Carga de comprobantes JPG, PNG, WEBP o PDF (máximo 5 MB).
- Historial y estado de pagos, cancelación y detalle de reservas confirmadas.
- Panel de empleado para aprobar o rechazar comprobantes.
- Gestión de canchas, precios, disponibilidad y horarios.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4

## Puesta en marcha

### 1. Backend

Desde `D:\GABO\moduloreservas`:

```bash
npm run db:start
npm run db:setup
npm run start:dev
```

El backend queda en `http://localhost:3000` y Swagger en `http://localhost:3000/api/docs`.

### 2. Frontend

Desde `D:\GABO\moduloreservas\frontend`:

```bash
npm install
copy .env.example .env.local
npm run dev
```

La aplicación queda en `http://localhost:3001`.

## Variables de entorno

| Variable | Valor por defecto |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000/api/v1` |

Si el backend usa otro puerto o dominio, actualiza `.env.local` y reinicia el servidor.

## Cuentas demo

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Cliente | `cliente@demo.com` | `Cliente123*` |
| Empleado | `empleado@canchas.com` | `Empleado123*` |

## Comandos

```bash
npm run dev        # desarrollo en el puerto 3001
npm run build      # compilación de producción
npm run start      # servidor de producción en el puerto 3001
npm run lint       # ESLint
npm run typecheck  # TypeScript sin emitir archivos
```
