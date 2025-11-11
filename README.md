# System Devil

Sistema para administrar las ventas y el inventario de Devil Films.

## 🎯 Objetivo del Proyecto

Administrar los procesos de venta, registro de pedidos y control de inventario de la empresa Devil Films, haciendo uso del sistema digital que facilite la organización, comunicación y seguimiento de las operaciones internas.

## 📦 Estructura del Monorepo

```
system-devil/
├── apps/
│   ├── api/              # Backend API (Node.js + Express + Prisma)
│   └── web/              # Frontend (Next.js 15 + shadcn/ui)
├── packages/
│   ├── eslint-config/    # Configuraciones de ESLint compartidas
│   ├── typescript-config/# Configuraciones de TypeScript compartidas
│   └── ui/               # Componentes UI compartidos (shadcn/ui)
└── turbo.json           # Configuración de Turborepo
```

## 🚀 Stack Tecnológico

### Backend (API)
- **Runtime**: Node.js con TypeScript
- **Framework**: Express.js
- **ORM**: Prisma
- **Base de Datos**: PostgreSQL
- **Autenticación**: JWT (jsonwebtoken)
- **Seguridad**: bcryptjs para hashing de contraseñas
- **Validación**: Zod

**Arquitectura**: Clean Architecture con separación de capas:
- Controllers
- Services (Lógica de negocio)
- Repositories (Acceso a datos)
- Middlewares

### Frontend (Web)
- **Framework**: Next.js 15 con App Router
- **UI Library**: React 19
- **Componentes**: shadcn/ui
- **Estilos**: TailwindCSS
- **Estado del Servidor**: TanStack React Query
- **Estado Global**: Zustand
- **Formularios**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Notificaciones**: Sonner

## 🎯 Características Principales

### Gestión de Ventas
- ✅ Registro de ventas con múltiples productos
- ✅ Generación de tickets/facturas
- ✅ Historial de ventas
- ✅ Reportes de ventas por periodo
- ✅ Métodos de pago (efectivo, tarjeta, transferencia)

### Control de Inventario
- ✅ Registro de productos con stock
- ✅ Categorías de productos
- ✅ Alertas de stock bajo
- ✅ Actualización automática de inventario al vender
- ✅ Historial de movimientos de inventario

### Gestión de Pedidos
- ✅ Registro de pedidos de clientes
- ✅ Estados de pedidos (pendiente, en proceso, completado, cancelado)
- ✅ Seguimiento de pedidos
- ✅ Notificaciones de cambio de estado

### Administración
- ✅ Gestión de clientes
- ✅ Dashboard con estadísticas de ventas
- ✅ Reportes y gráficas
- ✅ Usuarios y roles (admin, vendedor, almacén)
- ✅ Autenticación JWT

### Características Técnicas
- ✅ Diseño responsive
- ✅ Modo oscuro
- ✅ Validación de datos en backend y frontend
- ✅ Manejo de errores robusto
- ✅ TypeScript en todo el proyecto

## 🏁 Inicio Rápido

### Prerequisitos

- Node.js 18+
- pnpm
- PostgreSQL 14+

### Instalación

1. Instalar dependencias:
```bash
pnpm install
```

2. Configurar la base de datos:
```bash
# Crear base de datos PostgreSQL
createdb systemdevil

# Copiar variables de entorno del API
cd apps/api
cp .env.example .env
```

3. Editar `apps/api/.env` con tus credenciales:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/systemdevil"
JWT_SECRET=tu-secreto-super-seguro
PORT=4000
```

4. Configurar el frontend:
```bash
cd apps/web
cp .env.local.example .env.local
```

5. Ejecutar migraciones de Prisma:
```bash
cd apps/api
pnpm prisma:migrate
pnpm prisma:generate
```

### Desarrollo

Iniciar todos los servicios en modo desarrollo desde la raíz:

```bash
pnpm dev
```

Esto iniciará:
- API en `http://localhost:4000`
- Web en `http://localhost:3000`

O iniciar servicios individualmente:

```bash
# Solo API
cd apps/api
pnpm dev

# Solo Web
cd apps/web
pnpm dev
```

## 📚 Documentación Detallada

- [API Documentation](./apps/api/README.md)
- [Web Documentation](./apps/web/README.md)

## 🔧 Comandos Disponibles

```bash
# Desarrollo
pnpm dev          # Iniciar todos los servicios
pnpm build        # Construir todos los paquetes
pnpm lint         # Ejecutar linter en todo el proyecto

# API
cd apps/api
pnpm dev          # Modo desarrollo con hot reload
pnpm build        # Compilar TypeScript
pnpm start        # Iniciar en producción
pnpm prisma:migrate   # Ejecutar migraciones
pnpm prisma:studio    # Abrir Prisma Studio

# Web
cd apps/web
pnpm dev          # Modo desarrollo
pnpm build        # Construir para producción
pnpm start        # Iniciar servidor de producción
```

## 🗄️ Modelos de Base de Datos

### User (Usuario)
- `id`: String (CUID)
- `email`: String (único)
- `name`: String
- `password`: String (hash)
- `role`: Enum (ADMIN, VENDEDOR, ALMACEN)
- `createdAt`: DateTime
- `updatedAt`: DateTime

### Product (Producto)
- `id`: String (CUID)
- `name`: String
- `description`: String
- `sku`: String (código único)
- `price`: Decimal
- `cost`: Decimal
- `stock`: Int
- `minStock`: Int (para alertas)
- `categoryId`: String (FK)
- `imageUrl`: String (opcional)
- `isActive`: Boolean
- `createdAt`: DateTime
- `updatedAt`: DateTime

### Category (Categoría)
- `id`: String (CUID)
- `name`: String
- `description`: String (opcional)
- `products`: Relación con Product[]

### Customer (Cliente)
- `id`: String (CUID)
- `name`: String
- `email`: String (opcional)
- `phone`: String (opcional)
- `address`: String (opcional)
- `rfc`: String (opcional)
- `createdAt`: DateTime

### Sale (Venta)
- `id`: String (CUID)
- `saleNumber`: String (único, autoincremental)
- `customerId`: String (FK, opcional)
- `userId`: String (FK - vendedor)
- `total`: Decimal
- `subtotal`: Decimal
- `tax`: Decimal
- `paymentMethod`: Enum (EFECTIVO, TARJETA, TRANSFERENCIA)
- `status`: Enum (COMPLETADA, CANCELADA)
- `items`: Relación con SaleItem[]
- `createdAt`: DateTime

### SaleItem (Detalle de Venta)
- `id`: String (CUID)
- `saleId`: String (FK)
- `productId`: String (FK)
- `quantity`: Int
- `price`: Decimal
- `subtotal`: Decimal

### Order (Pedido)
- `id`: String (CUID)
- `orderNumber`: String (único, autoincremental)
- `customerId`: String (FK)
- `userId`: String (FK)
- `status`: Enum (PENDIENTE, EN_PROCESO, COMPLETADO, CANCELADO)
- `total`: Decimal
- `notes`: String (opcional)
- `items`: Relación con OrderItem[]
- `createdAt`: DateTime
- `updatedAt`: DateTime
- `deliveryDate`: DateTime (opcional)

### OrderItem (Detalle de Pedido)
- `id`: String (CUID)
- `orderId`: String (FK)
- `productId`: String (FK)
- `quantity`: Int
- `price`: Decimal
- `subtotal`: Decimal

### InventoryMovement (Movimiento de Inventario)
- `id`: String (CUID)
- `productId`: String (FK)
- `userId`: String (FK)
- `type`: Enum (ENTRADA, SALIDA, AJUSTE, VENTA, DEVOLUCION)
- `quantity`: Int
- `previousStock`: Int
- `newStock`: Int
- `reason`: String
- `createdAt`: DateTime

## 🔐 Seguridad

- Contraseñas hasheadas con bcrypt (10 rounds)
- Autenticación JWT
- Tokens con expiración configurable
- Validación de datos con Zod
- CORS configurado
- Sanitización de inputs

## 🎨 UI/UX

- Diseño moderno y limpio con shadcn/ui
- Responsive design
- Modo oscuro automático
- Notificaciones toast
- Loading states
- Error handling visual
- Animaciones suaves

## 📝 API Endpoints

### Auth
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Perfil del usuario

### Products (Productos)
- `POST /api/products` - Crear producto
- `GET /api/products` - Listar productos
- `GET /api/products/:id` - Obtener producto
- `PUT /api/products/:id` - Actualizar producto
- `DELETE /api/products/:id` - Eliminar producto
- `GET /api/products/low-stock` - Productos con stock bajo

### Categories (Categorías)
- `POST /api/categories` - Crear categoría
- `GET /api/categories` - Listar categorías
- `PUT /api/categories/:id` - Actualizar categoría
- `DELETE /api/categories/:id` - Eliminar categoría

### Customers (Clientes)
- `POST /api/customers` - Crear cliente
- `GET /api/customers` - Listar clientes
- `GET /api/customers/:id` - Obtener cliente
- `PUT /api/customers/:id` - Actualizar cliente
- `DELETE /api/customers/:id` - Eliminar cliente

### Sales (Ventas)
- `POST /api/sales` - Registrar venta
- `GET /api/sales` - Listar ventas
- `GET /api/sales/:id` - Obtener venta
- `DELETE /api/sales/:id` - Cancelar venta
- `GET /api/sales/reports/daily` - Reporte diario
- `GET /api/sales/reports/period` - Reporte por periodo

### Orders (Pedidos)
- `POST /api/orders` - Crear pedido
- `GET /api/orders` - Listar pedidos
- `GET /api/orders/:id` - Obtener pedido
- `PUT /api/orders/:id` - Actualizar pedido
- `PUT /api/orders/:id/status` - Cambiar estado
- `DELETE /api/orders/:id` - Cancelar pedido

### Inventory (Inventario)
- `GET /api/inventory` - Estado del inventario
- `POST /api/inventory/movement` - Registrar movimiento
- `GET /api/inventory/movements` - Historial de movimientos
- `GET /api/inventory/alerts` - Alertas de stock bajo

## 🚀 Despliegue

### API
1. Configurar variables de entorno en producción
2. Ejecutar migraciones: `pnpm prisma:migrate`
3. Construir: `pnpm build`
4. Iniciar: `pnpm start`

### Web
1. Configurar `NEXT_PUBLIC_API_URL`
2. Construir: `pnpm build`
3. Iniciar: `pnpm start`

## 🧩 Agregar Componentes de shadcn/ui

Para agregar más componentes de shadcn/ui a tu app:

```bash
pnpm dlx shadcn@latest add <component-name> -c apps/web
```

Los componentes se agregarán automáticamente a `packages/ui/src/components`.

## 💡 Uso de Componentes

Importar componentes desde el paquete `ui`:

```tsx
import { Button } from "@repo/ui/components/button"
import { Input } from "@repo/ui/components/input"
import { Card } from "@repo/ui/components/card"
```

---

¿Preguntas o problemas? Abre un issue en GitHub.
