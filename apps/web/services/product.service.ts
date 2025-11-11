import { api } from '../lib/api';
import type { Product } from '../lib/types';

export const productService = {
  async getAll(filters?: {
    categoryId?: string;
    isActive?: boolean;
    searchTerm?: string;
  }): Promise<Product[]> {
    const params = new URLSearchParams();
    if (filters?.categoryId) params.append('categoryId', filters.categoryId);
    if (filters?.isActive !== undefined) params.append('isActive', String(filters.isActive));
    if (filters?.searchTerm) params.append('searchTerm', filters.searchTerm);

    const response = await api.get<Product[]>(`/products?${params.toString()}`);
    return response.data;
  },

  async getById(id: string): Promise<Product> {
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  },

  async getLowStock(): Promise<Product[]> {
    const response = await api.get<Product[]>('/products/low-stock');
    return response.data;
  },

  async create(data: {
    name: string;
    description?: string;
    sku: string;
    price: number;
    cost: number;
    stock: number;
    minStock?: number;
    categoryId: string;
    imageUrl?: string;
  }): Promise<Product> {
    const response = await api.post<Product>('/products', data);
    return response.data;
  },

  async update(id: string, data: Partial<Product>): Promise<Product> {
    const response = await api.put<Product>(`/products/${id}`, data);
    return response.data;
  },

  async adjustStock(
    id: string,
    data: {
      quantity: number;
      reason: string;
      type: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
    }
  ): Promise<Product> {
    const response = await api.post<Product>(`/products/${id}/adjust-stock`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/products/${id}`);
  },
};
