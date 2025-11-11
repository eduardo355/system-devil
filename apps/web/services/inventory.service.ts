import { api } from '../lib/api';

interface InventoryStatus {
  id: string;
  name: string;
  sku: string;
  stock: number;
  minStock: number;
  category: string;
  status: 'SIN_STOCK' | 'STOCK_BAJO' | 'STOCK_NORMAL';
  price: number;
  cost: number;
}

interface LowStockAlert {
  id: string;
  name: string;
  sku: string;
  stock: number;
  minStock: number;
  category: string;
  deficit: number;
}

export const inventoryService = {
  async getStatus(): Promise<InventoryStatus[]> {
    const response = await api.get<InventoryStatus[]>('/inventory/status');
    return response.data;
  },

  async getAlerts(): Promise<LowStockAlert[]> {
    const response = await api.get<LowStockAlert[]>('/inventory/alerts');
    return response.data;
  },

  async getReport(filters?: {
    categoryId?: string;
    searchTerm?: string;
  }): Promise<any> {
    const params = new URLSearchParams();
    if (filters?.categoryId) params.append('categoryId', filters.categoryId);
    if (filters?.searchTerm) params.append('searchTerm', filters.searchTerm);

    const response = await api.get(`/inventory/report?${params.toString()}`);
    return response.data;
  },

  async createMovement(data: {
    productId: string;
    type: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
    quantity: number;
    reason: string;
  }): Promise<any> {
    const response = await api.post('/inventory/movements', data);
    return response.data;
  },

  async getMovements(filters?: {
    productId?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<any[]> {
    const params = new URLSearchParams();
    if (filters?.productId) params.append('productId', filters.productId);
    if (filters?.type) params.append('type', filters.type);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const response = await api.get(`/inventory/movements?${params.toString()}`);
    return response.data;
  },
};
