import { prisma } from '../config/database';
import type { Sale, Prisma, SaleStatus } from '@prisma/client';

export class SaleRepository {
  async create(data: Prisma.SaleCreateInput): Promise<Sale> {
    return prisma.sale.create({
      data,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        customer: true,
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

  async findById(id: string): Promise<Sale | null> {
    return prisma.sale.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        customer: true,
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

  async findBySaleNumber(saleNumber: string): Promise<Sale | null> {
    return prisma.sale.findUnique({
      where: { saleNumber },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        customer: true,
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

  async findAll(filters?: {
    userId?: string;
    customerId?: string;
    status?: SaleStatus;
    startDate?: Date;
    endDate?: Date;
  }): Promise<Sale[]> {
    const where: Prisma.SaleWhereInput = {};

    if (filters?.userId) {
      where.userId = filters.userId;
    }

    if (filters?.customerId) {
      where.customerId = filters.customerId;
    }

    if (filters?.status) {
      where.status = filters.status;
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

    return prisma.sale.findMany({
      where,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        customer: true,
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

  async getNextSaleNumber(): Promise<string> {
    const lastSale = await prisma.sale.findFirst({
      orderBy: {
        saleNumber: 'desc',
      },
      select: {
        saleNumber: true,
      },
    });

    if (!lastSale) {
      return 'V-00001';
    }

    const lastNumber = parseInt(lastSale.saleNumber.split('-')[1]);
    const nextNumber = lastNumber + 1;
    return `V-${nextNumber.toString().padStart(5, '0')}`;
  }

  async getSalesByPeriod(startDate: Date, endDate: Date): Promise<Sale[]> {
    return prisma.sale.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        status: 'COMPLETADA',
      },
      include: {
        items: true,
      },
    });
  }

  async getDailySales(date: Date): Promise<Sale[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.getSalesByPeriod(startOfDay, endOfDay);
  }

  async getTotalSales(filters?: { startDate?: Date; endDate?: Date }): Promise<number> {
    const where: Prisma.SaleWhereInput = {
      status: 'COMPLETADA',
    };

    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.createdAt.lte = filters.endDate;
      }
    }

    const result = await prisma.sale.aggregate({
      where,
      _sum: {
        total: true,
      },
    });

    return Number(result._sum.total || 0);
  }

  async update(id: string, data: Prisma.SaleUpdateInput): Promise<Sale> {
    return prisma.sale.update({
      where: { id },
      data,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        customer: true,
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

  async delete(id: string): Promise<Sale> {
    return prisma.sale.delete({
      where: { id },
    });
  }
}

export const saleRepository = new SaleRepository();
