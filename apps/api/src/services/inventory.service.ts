import { inventoryRepository } from '../repositories/inventory.repository';
import { productRepository } from '../repositories/product.repository';
import type { InventoryMovement, MovementType } from '@prisma/client';

interface CreateMovementDTO {
  productId: string;
  userId: string;
  type: MovementType;
  quantity: number;
  reason: string;
}

export class InventoryService {
  async createMovement(data: CreateMovementDTO): Promise<InventoryMovement> {
    const product = await productRepository.findById(data.productId);
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    const previousStock = product.stock;
    let newStock: number;

    // Calcular nuevo stock según el tipo de movimiento
    switch (data.type) {
      case 'ENTRADA':
        newStock = previousStock + data.quantity;
        break;
      case 'SALIDA':
        newStock = previousStock - data.quantity;
        if (newStock < 0) {
          throw new Error('Stock insuficiente');
        }
        break;
      case 'AJUSTE':
        // Para ajuste, quantity puede ser positivo o negativo
        newStock = data.quantity;
        break;
      default:
        throw new Error('Tipo de movimiento no válido');
    }

    // Actualizar stock del producto
    await productRepository.update(data.productId, { stock: newStock });

    // Crear registro de movimiento
    const movement = await inventoryRepository.createMovement({
      product: { connect: { id: data.productId } },
      user: { connect: { id: data.userId } },
      type: data.type,
      quantity: Math.abs(data.quantity),
      previousStock,
      newStock,
      reason: data.reason,
    });

    return movement;
  }

  async getMovements(filters?: {
    productId?: string;
    userId?: string;
    type?: MovementType;
    startDate?: Date;
    endDate?: Date;
  }): Promise<InventoryMovement[]> {
    return inventoryRepository.findMovements(filters);
  }

  async getMovementsByProduct(productId: string, limit?: number): Promise<InventoryMovement[]> {
    return inventoryRepository.findMovementsByProduct(productId, limit);
  }

  async getInventoryStatus(): Promise<any[]> {
    return inventoryRepository.getInventoryStatus();
  }

  async getLowStockAlerts(): Promise<any[]> {
    return inventoryRepository.getLowStockAlerts();
  }

  async getInventoryReport(filters?: {
    categoryId?: string;
    searchTerm?: string;
  }): Promise<any> {
    const products = await productRepository.findAll({
      categoryId: filters?.categoryId,
      searchTerm: filters?.searchTerm,
      isActive: true,
    });

    const totalProducts = products.length;
    const totalValue = products.reduce((sum, p) => sum + Number(p.price) * p.stock, 0);
    const totalCost = products.reduce((sum, p) => sum + Number(p.cost) * p.stock, 0);
    const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
    const outOfStockCount = products.filter((p) => p.stock === 0).length;

    return {
      totalProducts,
      totalValue,
      totalCost,
      profit: totalValue - totalCost,
      lowStockCount,
      outOfStockCount,
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        stock: p.stock,
        minStock: p.minStock,
        price: p.price,
        cost: p.cost,
        value: Number(p.price) * p.stock,
        categoryId: p.categoryId,
      })),
    };
  }
}

export const inventoryService = new InventoryService();
