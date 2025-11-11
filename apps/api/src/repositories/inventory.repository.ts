import { prisma } from '../config/database';
import type { InventoryMovement, Prisma, MovementType } from '@prisma/client';

export class InventoryRepository {
  async createMovement(data: Prisma.InventoryMovementCreateInput): Promise<InventoryMovement> {
    return prisma.inventoryMovement.create({
      data,
      include: {
        product: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findMovements(filters?: {
    productId?: string;
    userId?: string;
    type?: MovementType;
    startDate?: Date;
    endDate?: Date;
  }): Promise<InventoryMovement[]> {
    const where: Prisma.InventoryMovementWhereInput = {};

    if (filters?.productId) {
      where.productId = filters.productId;
    }

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    if (filters?.type) {
      where.type = filters.type;
    }

    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.createdAt.lte = filters.endDate;
      }
    }

    return prisma.inventoryMovement.findMany({
      where,
      include: {
        product: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findMovementsByProduct(productId: string, limit?: number): Promise<InventoryMovement[]> {
    return prisma.inventoryMovement.findMany({
      where: {
        productId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });
  }

  async getInventoryStatus(): Promise<any[]> {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      include: {
        category: true,
      },
      orderBy: {
        stock: 'asc',
      },
    });

    return products.map((product) => ({
      id: product.id,
      name: product.name,
      sku: product.sku,
      stock: product.stock,
      minStock: product.minStock,
      category: product.category.name,
      status:
        product.stock === 0
          ? 'SIN_STOCK'
          : product.stock <= product.minStock
          ? 'STOCK_BAJO'
          : 'STOCK_NORMAL',
      price: product.price,
      cost: product.cost,
    }));
  }

  async getLowStockAlerts(): Promise<any[]> {
    const products = await prisma.product.findMany({
      where: {
        stock: {
          lte: prisma.product.fields.minStock,
        },
        isActive: true,
      },
      include: {
        category: true,
      },
      orderBy: {
        stock: 'asc',
      },
    });

    return products.map((product) => ({
      id: product.id,
      name: product.name,
      sku: product.sku,
      stock: product.stock,
      minStock: product.minStock,
      category: product.category.name,
      deficit: product.minStock - product.stock,
    }));
  }
}

export const inventoryRepository = new InventoryRepository();
