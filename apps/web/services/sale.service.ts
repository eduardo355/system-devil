import { api } from '../lib/api';
import type { Sale, SaleItem } from '../lib/types';

export const saleService = {
  async getAll(filters?: {
    customerId?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Sale[]> {
    const params = new URLSearchParams();
    if (filters?.customerId) params.append('customerId', filters.customerId);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const response = await api.get<Sale[]>(`/sales?${params.toString()}`);
    return response.data;
  },

  async getById(id: string): Promise<Sale> {
    const response = await api.get<Sale>(`/sales/${id}`);
    return response.data;
  },

  async getDailySales(date?: string): Promise<Sale[]> {
    const params = date ? `?date=${date}` : '';
    const response = await api.get<Sale[]>(`/sales/daily${params}`);
    return response.data;
  },

  async getSalesReport(startDate: string, endDate: string): Promise<{
    sales: Sale[];
    totalSales: number;
    count: number;
    averageSale: number;
  }> {
    const response = await api.get(`/sales/reports?startDate=${startDate}&endDate=${endDate}`);
    return response.data;
  },

  async create(data: {
    customerId?: string;
    items: {
      productId: string;
      quantity: number;
      price: number;
    }[];
    paymentMethod: 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA';
    tax?: number;
  }): Promise<Sale> {
    const response = await api.post<Sale>('/sales', data);
    return response.data;
  },

  async cancel(id: string): Promise<Sale> {
    const response = await api.post<Sale>(`/sales/${id}/cancel`);
    return response.data;
  },
};
