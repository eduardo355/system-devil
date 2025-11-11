# System Devil API

Backend API con arquitectura limpia (Clean Architecture) para el proyecto System Devil.

## 🏗️ Arquitectura

La API sigue el patrón de **Clean Architecture** con las siguientes capas:

```
src/
├── config/          # Configuración (DB, env)
├── types/           # TypeScript types e interfaces
├── utils/           # Utilidades (JWT, bcrypt)
├── middlewares/     # Middlewares Express
├── repositories/    # Capa de datos (Prisma)
├── services/        # Lógica de negocio
├── controllers/     # Controladores HTTP
├── routes/          # Definición de rutas
├── app.ts           # Configuración Express
└── index.ts         # Entry point
```

## 🚀 Comenzar

### Prerequisitos

- Node.js 18+
- PostgreSQL 14+
- pnpm

### Instalación

1. Instalar dependencias:
```bash
pnpm install
```

2. Copiar variables de entorno:
```bash
cp .env.example .env
```

3. Configurar la base de datos en `.env`:
```
DATABASE_URL="postgresql://user:password@localhost:5432/systemdevil?schema=public"
JWT_SECRET=your-super-secret-jwt-key
```

4. Generar el cliente Prisma:
```bash
pnpm prisma:generate
```

5. Ejecutar migraciones:
```bash
pnpm prisma:migrate
```

6. Iniciar el servidor:
```bash
pnpm dev
```

## 📚 API Endpoints

### Authentication

- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/profile` - Obtener perfil (requiere auth)

### Tasks

- `POST /api/tasks` - Crear tarea (requiere auth)
- `GET /api/tasks` - Obtener tareas del usuario (requiere auth)
- `GET /api/tasks/all` - Obtener todas las tareas (solo admin)
- `GET /api/tasks/:id` - Obtener tarea específica (requiere auth)
- `PUT /api/tasks/:id` - Actualizar tarea (requiere auth)
- `DELETE /api/tasks/:id` - Eliminar tarea (requiere auth)

### Health Check

- `GET /api/health` - Estado de la API

## 🗄️ Base de Datos

### Modelos

#### User
- id (String)
- email (String, único)
- name (String, opcional)
- password (String, hash)
- role (Enum: USER, ADMIN)
- tasks (Relación Task[])

#### Task
- id (String)
- title (String)
- description (String, opcional)
- status (Enum: TODO, IN_PROGRESS, DONE)
- priority (Enum: LOW, MEDIUM, HIGH)
- userId (String, FK)
- user (Relación User)

## 🔐 Seguridad

- Contraseñas hasheadas con bcrypt
- Autenticación JWT
- Validación de datos con Zod
- CORS configurado

## 📝 Scripts

- `pnpm dev` - Modo desarrollo con hot reload
- `pnpm build` - Compilar TypeScript
- `pnpm start` - Iniciar servidor en producción
- `pnpm prisma:generate` - Generar cliente Prisma
- `pnpm prisma:migrate` - Ejecutar migraciones
- `pnpm prisma:studio` - Abrir Prisma Studio

## 🧪 Ejemplo de Uso

### Registrar Usuario

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "name": "John Doe",
    "password": "securepassword123"
  }'
```

### Login

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword123"
  }'
```

### Crear Tarea

```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Mi primera tarea",
    "description": "Descripción de la tarea",
    "status": "TODO",
    "priority": "HIGH"
  }'
```
