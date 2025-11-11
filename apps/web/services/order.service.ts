import { api } from '../lib/api';
import type { Order } from '../lib/types';

export const orderService = {
  async getAll(filters?: {
    customerId?: string;
    status?: 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADO' | 'CANCELADO';
    startDate?: string;
    endDate?: string;
  }): Promise<Order[]> {
    const params = new URLSearchParams();
    if (filters?.customerId) params.append('customerId', filters.customerId);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const response = await api.get<Order[]>(`/orders?${params.toString()}`);
    return response.data;
  },

  async getById(id: string): Promise<Order> {
    const response = await api.get<Order>(`/orders/${id}`);
    return response.data;
  },

  async create(data: {
    customerId: string;
    items: {
      productId: string;
      quantity: number;
      price: number;
    }[];
    notes?: string;
    deliveryDate?: string;
  }): Promise<Order> {
    const response = await api.post<Order>('/orders', data);
    return response.data;
  },

  async updateStatus(
    id: string,
    status: 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADO' | 'CANCELADO'
  ): Promise<Order> {
    const response = await api.put<Order>(`/orders/${id}/status`, { status });
    return response.data;
  },

  async update(id: string, data: Partial<Order>): Promise<Order> {
    const response = await api.put<Order>(`/orders/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/orders/${id}`);
  },
};
