# Clase 17 — Swagger, Entidades y Migraciones (Backend)

Documento de referencia para **volver a configurar el proyecto en otra computadora** después de traer los cambios.

Proyecto: `back_nest_angularDA` (NestJS + TypeORM + PostgreSQL)

---

## 1. Qué se hizo en esta clase

| Diapositiva | Cambio realizado |
|---|---|
| 3-7 | Swagger en `src/main.ts`: `DocumentBuilder`, título/versión/tag, `SwaggerModule.setup('api', ...)` y `.addBearerAuth()` |
| 4-6 | `@ApiTags(...)` en todos los controladores: `auth`, `categoria`, `cliente`, `pedido`, `persona`, `producto`, `role`, `usuario` |
| 8 | `@ApiBearerAuth()` + `@ApiTags('usuario')` en `users.controller.ts` |
| 10-11 | `@UseGuards(JwtAuthGuard)` en `categoria.controller.ts` |
| 12-20 | Registro con hash: `AuthService.funRegister()` con `hash(password, 12)` y `userRepository.save()`; `AuthModule` importa `TypeOrmModule.forFeature([User])` |
| 24-30 | Login real contra la BD: busca por `email`, `compare()` de bcrypt, 404 si no existe, 401 si la contraseña es incorrecta, devuelve `{ user, token }` |
| 31 | Entidad `User` con `email` único y tipos/longitudes |
| 32 | `CreateUserDto` con `@ApiProperty` + validaciones (`@IsEmail`, `@IsNotEmpty`, `@IsString`, `@MinLength`) |
| 33 | Entidad `Categoria` (`nombre varchar(50)`, `detalle text nullable`) |
| 34 | Entidad `Producto` (`precio decimal(10,2)`, `descripcion text`, `estado boolean default true`, etc.) |
| 35 | Nueva base de datos `back_nest_angular_3` |
| 36 | Se borraron las migraciones viejas y se generó una nueva: `src/database/migrations/1795748003129-update_tables.ts` |
| 37 | Guard de `categoria` comentado temporalmente (`//@UseGuards(JwtAuthGuard)`) |
| 38-39 | Pruebas de crear y listar categorías |

Además se corrigieron detalles para que todo funcione:

- DTOs `login-auth.dto.ts` / `register-auth.dto.ts` estaban intercambiados → se dejaron con el nombre correcto.
- Se unificó el secreto JWT en `MI_CODIGO_SECRETO` entre `auth.module.ts` y `jwt.strategy.ts`.
- Se agregó `@ApiProperty` a los DTO de auth para que Swagger muestre `email`/`password`/`name` (antes salía `{}`).
- `CategoriaService` con CRUD real (create/findOne/update/remove) contra la BD.

---

## 2. Requisitos en la nueva computadora

- Node.js 20+ (probado con Node 24) y npm
- PostgreSQL en ejecución
- PgAdmin (opcional, para crear la BD con interfaz)
- Git

---

## 3. Traer los cambios

```bash
git pull origin master
```

> Rama del proyecto backend: `master`.

---

## 4. Instalar dependencias

```bash
npm install
```

Dependencia nueva de esta clase: **`@nestjs/swagger@^11`** (compatible con Nest 11).
Las demás (`bcrypt`, `pg`, `typeorm`, `@nestjs/typeorm`, `@nestjs/jwt`, `passport-jwt`) ya venían en el proyecto.

Verificar que compile:

```bash
npm run build
```

---

## 5. Crear la base de datos

Crea una base **vacía** llamada `back_nest_angular_3`.

Con terminal (ajusta puerto/usuario si tu Postgres es distinto):

```bash
createdb -h localhost -p 5433 -U postgres back_nest_angular_3
```

Con PgAdmin:

1. Clic derecho en **Databases → Create → Database**
2. Nombre: `back_nest_angular_3`
3. Owner: `postgres`
4. **Save**

> Importante: la BD debe estar vacía antes de correr las migraciones.

---

## 6. Configurar `.env.development`

Edita `back_nest_angularDA/.env.development` con **tus** credenciales locales:

```env
PORT_DB=5433
PORT=5433
HOST='localhost'
PASSWORD=TU_PASSWORD_DE_POSTGRES
USERNAME=postgres
DATABASE='back_nest_angular_3'

SECRET_JWT="MI_CODIGO_SECRETO"
```

Notas:

- `PORT_DB` y `PORT`: puerto de PostgreSQL. Si tu Postgres usa el estándar, pon `5432` en ambos.
- `PASSWORD` / `USERNAME`: los de tu instalación de Postgres.
- `DATABASE`: debe coincidir con la base que creaste.
- El `.env.development` viene en el repo, así que **solo ajusta puerto/usuario/clave** si en tu máquina son distintos.

---

## 7. Ejecutar las migraciones

```bash
npm run migration:run
```

Esto crea las 10 tablas (`categoria`, `clientes`, `pedidos`, `pedido_producto`, `producto`, `persona`, `roles`, `role_user`, `user`, `migrations`).

> No borres el archivo `src/database/migrations/1795748003129-update_tables.ts`: ya viene en el repo. Solo debes ejecutarlo.

Verificar que se crearon:

```bash
psql -h localhost -p 5433 -U postgres -d back_nest_angular_3 -c "\dt"
```

---

## 8. Levantar el servidor

```bash
npm run start:dev
```

- API: http://localhost:3000
- **Swagger:** http://localhost:3000/api

---

## 9. Probar en Swagger

1. **POST /auth/register**
   ```json
   { "name": "David", "email": "david@example.com", "password": "123456" }
   ```
2. **POST /auth/login**
   ```json
   { "email": "david@example.com", "password": "123456" }
   ```
   Copia el valor de **`token`** (el string `eyJ...`).
3. Clic en **Authorize** (arriba a la derecha) → pega **solo el token** (sin la palabra `Bearer`) → `Authorize` → `Close`.
4. **GET /users** → `Try it out` → `Execute` → verás el arreglo JSON.
5. **POST /categoria** → `{ "nombre": "Test ropa" }` → `Execute`.

> El token dura **880s (~14 min)**. Si expira, vuelve a hacer login.

---

## 10. Regenerar migraciones (solo si cambias entidades)

Si modificas entidades y necesitas una nueva migración:

```bash
# macOS / Linux
npm run migration:generate:mac --name=update_tables

# Windows
npm run migration:generate:win --name=update_tables

# Aplicar
npm run migration:run
```

Si quieres regenerar desde cero: borra los archivos de `src/database/migrations/`, crea una BD vacía nueva y repite generar + ejecutar.

---

## 11. Frontend (opcional, proyecto `frontDA`)

```bash
cd frontDA
npm install
npm run start
```

El frontend apunta a `http://127.0.0.1:3000` (`src/environments/environment.development.ts` → `urlServidor`). Asegúrate de tener el backend corriendo.

---

## 12. Problemas comunes

| Síntoma | Causa / Solución |
|---|---|
| `401 Unauthorized` en `/users` | Token vencido (880s) o pegaste `Bearer ...` en Authorize. Genera token nuevo y pega solo `eyJ...` |
| `400 El formato debe ser de correo` | Usaste el ejemplo `"string"` como email. Usa un correo válido |
| `relation "..." does not exist` | No se corrieron las migraciones → `npm run migration:run` |
| `database "back_nest_angular_3" does not exist` | Crea la base (paso 5) y revisa `DATABASE` en `.env.development` |
| No conecta a la BD | Revisa `HOST`, `PORT_DB`/`PORT`, `USERNAME`, `PASSWORD` en `.env.development` |
| `JWT ... invalid signature` | El secreto debe ser `MI_CODIGO_SECRETO` en `auth.module.ts` y `jwt.strategy.ts` |
| `POST /users` responde `"This action adds a new user"` | Es un stub generado por Nest; la creación real de usuarios es por `POST /auth/register` |

---

## 13. Estado de los endpoints

| Endpoint | Estado |
|---|---|
| `GET /` | OK |
| `POST /auth/register` | OK (guarda con hash) |
| `POST /auth/login` | OK (devuelve token) |
| `GET /users` | OK (lee de BD, requiere token) |
| `GET/PATCH/DELETE /users/:id` | Stub (no toca BD) |
| `POST /users` | Stub (no guarda) |
| `GET/POST/PATCH/DELETE /categoria` | OK (CRUD real en BD) |
| `persona`, `producto`, `role`, `cliente`, `pedido` | Stubs (no tocan BD) |

---

## 14. Archivos creados / modificados en esta clase

Creado:

- `src/database/migrations/1795748003129-update_tables.ts`

Modificados:

- `.env.development`
- `package.json` / `package-lock.json` (se agregó `@nestjs/swagger`)
- `src/main.ts`
- `src/modules/auth/auth.controller.ts`
- `src/modules/auth/auth.module.ts`
- `src/modules/auth/auth.service.ts`
- `src/modules/auth/jwt.strategy.ts`
- `src/modules/auth/dto/login-auth.dto.ts`
- `src/modules/auth/dto/register-auth.dto.ts`
- `src/modules/categoria/categoria.controller.ts`
- `src/modules/categoria/categoria.service.ts`
- `src/modules/categoria/entities/categoria.entity.ts`
- `src/modules/cliente/cliente.controller.ts`
- `src/modules/pedido/pedido.controller.ts`
- `src/modules/persona/persona.controller.ts`
- `src/modules/producto/producto.controller.ts`
- `src/modules/producto/entities/producto.entity.ts`
- `src/modules/role/role.controller.ts`
- `src/modules/users/users.controller.ts`
- `src/modules/users/entities/user.entity.ts`
- `src/modules/users/dto/create-user.dto.ts`

Eliminados:

- Las 11 migraciones antiguas de `src/database/migrations/` (reemplazadas por la nueva).
