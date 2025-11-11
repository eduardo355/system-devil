# System Devil Web

Frontend de la aplicación System Devil construido con Next.js 15, React 19 y shadcn/ui.

## 🚀 Características

- ⚡ Next.js 15 con App Router
- ⚛️ React 19
- 🎨 shadcn/ui components
- 🎭 TailwindCSS para estilos
- 🔐 Autenticación JWT
- 📊 React Query para manejo de estado del servidor
- 🍞 Sonner para notificaciones
- 🐻 Zustand para estado global
- ✅ Validación con Zod y React Hook Form

## 📁 Estructura del Proyecto

```
app/
├── (auth)/
│   ├── login/          # Página de inicio de sesión
│   └── register/       # Página de registro
├── dashboard/          # Dashboard principal
│   └── tasks/         # Gestión de tareas
│       └── new/       # Crear nueva tarea
├── layout.tsx         # Layout principal
└── page.tsx           # Página de inicio

components/
└── providers.tsx      # Providers de React Query

lib/
├── api.ts            # Cliente Axios configurado
├── env.ts            # Variables de entorno
├── store.ts          # Zustand store
└── types.ts          # TypeScript types

services/
├── auth.service.ts   # Servicios de autenticación
└── task.service.ts   # Servicios de tareas
```

## 🎯 Comenzar

### Prerequisitos

- Node.js 18+
- pnpm

### Instalación

1. Instalar dependencias:
```bash
pnpm install
```

2. Copiar variables de entorno:
```bash
cp .env.local.example .env.local
```

3. Configurar la URL del API:
```
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

4. Iniciar el servidor de desarrollo:
```bash
pnpm dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📝 Scripts

- `pnpm dev` - Iniciar servidor de desarrollo
- `pnpm build` - Construir para producción
- `pnpm start` - Iniciar servidor en producción
- `pnpm lint` - Ejecutar ESLint

## 🎨 Componentes UI

La aplicación utiliza componentes de **shadcn/ui** incluyendo:

- Button
- Card
- Input
- Label
- Toast (Sonner)

Todos los componentes están en el paquete `@workspace/ui` del monorepo.

## 🔐 Autenticación

La autenticación se maneja con:
- JWT tokens almacenados en localStorage
- Zustand para el estado de autenticación
- Interceptores de Axios para agregar tokens automáticamente
- Redirección automática en tokens inválidos

## 📊 Gestión de Estado

- **React Query**: Para datos del servidor (tareas, perfil de usuario)
- **Zustand**: Para estado global de autenticación
- **React Hook Form**: Para formularios
- **Zod**: Para validación de esquemas

## 🎯 Rutas

### Públicas
- `/` - Página de inicio
- `/login` - Iniciar sesión
- `/register` - Registrarse

### Protegidas (requieren autenticación)
- `/dashboard` - Dashboard principal
- `/dashboard/tasks/new` - Crear nueva tarea

## 🌈 Temas

La aplicación soporta modo claro y oscuro automático basado en las preferencias del sistema.

## 🔄 Flujo de Trabajo

1. Usuario se registra o inicia sesión
2. El token JWT se guarda en Zustand y localStorage
3. Las peticiones incluyen automáticamente el token
4. El usuario puede crear, ver, editar y eliminar tareas
5. Los cambios se reflejan inmediatamente usando React Query

## 🛠️ Tecnologías

- **Framework**: Next.js 15
- **UI**: React 19, shadcn/ui, TailwindCSS
- **Estado**: React Query, Zustand
- **Formularios**: React Hook Form, Zod
- **HTTP**: Axios
- **Notificaciones**: Sonner
