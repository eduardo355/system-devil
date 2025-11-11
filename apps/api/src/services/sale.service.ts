import { saleRepository } from '../repositories/sale.repository';
import { productRepository } from '../repositories/product.repository';
import { inventoryRepository } from '../repositories/inventory.repository';
import { prisma } from '../config/database';
import type { Sale, PaymentMethod } from '@prisma/client';

interface SaleItemDTO {
  productId: string;
  quantity: number;
  price: number;
}

interface CreateSaleDTO {
  customerId?: string;
  userId: string;
  items: SaleItemDTO[];
  paymentMethod: PaymentMethod;
  tax?: number;
}

export class SaleService {
  async createSale(data: CreateSaleDTO): Promise<Sale> {
    // Validar stock de todos los productos
    for (const item of data.items) {
      const product = await productRepository.findById(item.productId);
      if (!product) {
        throw new Error(`Producto ${item.productId} no encontrado`);
      }
      if (!product.isActive) {
        throw new Error(`El producto ${product.name} no está activo`);
      }
      if (product.stock < item.quantity) {
        throw new Error(`Stock insuficiente para el producto ${product.name}`);
      }
    }

    // Calcular totales
    let subtotal = 0;
    const itemsData = data.items.map((item) => {
      const itemSubtotal = item.price * item.quantity;
      subtotal += itemSubtotal;
      return {
        product: { connect: { id: item.productId } },
        quantity: item.quantity,
        price: item.price,
        subtotal: itemSubtotal,
      };
    });

    const tax = data.tax || 0;
    const total = subtotal + tax;

    // Generar número de venta
    const saleNumber = await saleRepository.getNextSaleNumber();

    // Crear la venta con transacción
    const sale = await prisma.$transaction(async (tx) => {
      // Crear la venta
      const newSale = await tx.sale.create({
        data: {
          saleNumber,
          customer: data.customerId ? { connect: { id: data.customerId } } : undefined,
          user: { connect: { id: data.userId } },
          subtotal,
          tax,
          total,
          paymentMethod: data.paymentMethod,
          status: 'COMPLETADA',
          items: {
            create: itemsData,
          },
        },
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

      // Reducir stock y registrar movimientos
      for (const item of data.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) continue;

        const newStock = product.stock - item.quantity;

        // Actualizar stock
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: newStock },
        });

        // Registrar movimiento de inventario
        await tx.inventoryMovement.create({
          data: {
            product: { connect: { id: item.productId } },
            user: { connect: { id: data.userId } },
            type: 'VENTA',
            quantity: item.quantity,
            previousStock: product.stock,
            newStock,
            reason: `Venta ${saleNumber}`,
          },
        });
      }

      return newSale;
    });

    return sale;
  }

  async getSaleById(id: string): Promise<Sale> {
    const sale = await saleRepository.findById(id);
    if (!sale) {
      throw new Error('Venta no encontrada');
    }
    return sale;
  }

  async getSaleBySaleNumber(saleNumber: string): Promise<Sale> {
    const sale = await saleRepository.findBySaleNumber(saleNumber);
    if (!sale) {
      throw new Error('Venta no encontrada');
    }
    return sale;
  }

  async getAllSales(filters?: {
    userId?: string;
    customerId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<Sale[]> {
    return saleRepository.findAll(filters);
  }

  async getDailySales(date?: Date): Promise<Sale[]> {
    const targetDate = date || new Date();
    return saleRepository.getDailySales(targetDate);
  }

  async getSalesReport(startDate: Date, endDate: Date) {
    const sales = await saleRepository.getSalesByPeriod(startDate, endDate);
    const totalSales = await saleRepository.getTotalSales({ startDate, endDate });

    return {
      sales,
      totalSales,
      count: sales.length,
      averageSale: sales.length > 0 ? totalSales / sales.length : 0,
    };
  }

  async cancelSale(id: string, userId: string): Promise<Sale> {
    const sale = await saleRepository.findById(id);
    if (!sale) {
      throw new Error('Venta no encontrada');
    }

    if (sale.status === 'CANCELADA') {
      throw new Error('La venta ya está cancelada');
    }

    // Cancelar venta y devolver stock con transacción
    const canceledSale = await prisma.$transaction(async (tx) => {
      // Actualizar estado de la venta
      const updated = await tx.sale.update({
        where: { id },
        data: { status: 'CANCELADA' },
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

      // Devolver stock
      for (const item of sale.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) continue;

        const newStock = product.stock + item.quantity;

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: newStock },
        });

        // Registrar movimiento de devolución
        await tx.inventoryMovement.create({
          data: {
            product: { connect: { id: item.productId } },
            user: { connect: { id: userId } },
            type: 'DEVOLUCION',
            quantity: item.quantity,
            previousStock: product.stock,
            newStock,
            reason: `Cancelación de venta ${sale.saleNumber}`,
          },
        });
      }

      return updated;
    });

    return canceledSale;
  }
}

export const saleService = new SaleService();
