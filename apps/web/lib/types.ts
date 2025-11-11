export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'VENDEDOR' | 'ALMACEN';
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  name: string;
  password: string;
  role?: 'ADMIN' | 'VENDEDOR' | 'ALMACEN';
}

export interface ApiError {
  error: string | any[];
}

// Product Types
export interface Product {
  id: string;
  name: string;
  description?: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  categoryId: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category?: Category;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  rfc?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  subtotal: number;
  product?: Product;
}

export interface Sale {
  id: string;
  saleNumber: string;
  customerId?: string;
  userId: string;
  total: number;
  subtotal: number;
  tax: number;
  paymentMethod: 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';
  status: 'COMPLETADA' | 'CANCELADA';
  createdAt: string;
  customer?: Customer;
  user?: User;
  items: SaleItem[];
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  subtotal: number;
  product?: Product;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  userId: string;
  status: 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADO' | 'CANCELADO';
  total: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  deliveryDate?: string;
  customer?: Customer;
  user?: User;
  items: OrderItem[];
}

export interface InventoryMovement {
  id: string;
  productId: string;
  userId: string;
  type: 'ENTRADA' | 'SALIDA' | 'AJUSTE' | 'VENTA' | 'DEVOLUCION';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  createdAt: string;
  product?: Product;
  user?: User;
}


