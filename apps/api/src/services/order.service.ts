import { orderRepository } from '../repositories/order.repository';
import { productRepository } from '../repositories/product.repository';
import { prisma } from '../config/database';
import type { Order, OrderStatus } from '@prisma/client';

interface OrderItemDTO {
  productId: string;
  quantity: number;
  price: number;
}

interface CreateOrderDTO {
  customerId: string;
  userId: string;
  items: OrderItemDTO[];
  notes?: string;
  deliveryDate?: Date;
}

interface UpdateOrderDTO {
  notes?: string;
  deliveryDate?: Date;
  status?: OrderStatus;
}

export class OrderService {
  async createOrder(data: CreateOrderDTO): Promise<Order> {
    // Validar que los productos existan
    for (const item of data.items) {
      const product = await productRepository.findById(item.productId);
      if (!product) {
        throw new Error(`Producto ${item.productId} no encontrado`);
      }
      if (!product.isActive) {
        throw new Error(`El producto ${product.name} no está activo`);
      }
    }

    // Calcular total
    let total = 0;
    const itemsData = data.items.map((item) => {
      const itemSubtotal = item.price * item.quantity;
      total += itemSubtotal;
      return {
        product: { connect: { id: item.productId } },
        quantity: item.quantity,
        price: item.price,
        subtotal: itemSubtotal,
      };
    });

    // Generar número de pedido
    const orderNumber = await orderRepository.getNextOrderNumber();

    // Crear el pedido
    const order = await prisma.order.create({
      data: {
        orderNumber,
        customer: { connect: { id: data.customerId } },
        user: { connect: { id: data.userId } },
        total,
        notes: data.notes,
        deliveryDate: data.deliveryDate,
        status: 'PENDIENTE',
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

    return order;
  }

  async getOrderById(id: string): Promise<Order> {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new Error('Pedido no encontrado');
    }
    return order;
  }

  async getOrderByOrderNumber(orderNumber: string): Promise<Order> {
    const order = await orderRepository.findByOrderNumber(orderNumber);
    if (!order) {
      throw new Error('Pedido no encontrado');
    }
    return order;
  }

  async getAllOrders(filters?: {
    userId?: string;
    customerId?: string;
    status?: OrderStatus;
    startDate?: Date;
    endDate?: Date;
  }): Promise<Order[]> {
    return orderRepository.findAll(filters);
  }

  async updateOrder(id: string, data: UpdateOrderDTO): Promise<Order> {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new Error('Pedido no encontrado');
    }

    if (order.status === 'COMPLETADO' || order.status === 'CANCELADO') {
      throw new Error('No se puede modificar un pedido completado o cancelado');
    }

    return orderRepository.update(id, data);
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new Error('Pedido no encontrado');
    }

    // Validar transiciones de estado
    if (order.status === 'CANCELADO') {
      throw new Error('No se puede cambiar el estado de un pedido cancelado');
    }

    if (order.status === 'COMPLETADO' && status !== 'COMPLETADO') {
      throw new Error('No se puede cambiar el estado de un pedido completado');
    }

    return orderRepository.updateStatus(id, status);
  }

  async completeOrder(id: string, userId: string): Promise<Order> {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new Error('Pedido no encontrado');
    }

    if (order.status === 'COMPLETADO') {
      throw new Error('El pedido ya está completado');
    }

    if (order.status === 'CANCELADO') {
      throw new Error('No se puede completar un pedido cancelado');
    }

    // Verificar stock disponible
    for (const item of order.items) {
      const product = await productRepository.findById(item.productId);
      if (!product || product.stock < item.quantity) {
        throw new Error(`Stock insuficiente para el producto ${product?.name || item.productId}`);
      }
    }

    // Completar pedido y reducir stock con transacción
    const completedOrder = await prisma.$transaction(async (tx) => {
      // Actualizar estado del pedido
      const updated = await tx.order.update({
        where: { id },
        data: { status: 'COMPLETADO' },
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

      // Reducir stock
      for (const item of order.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (!product) continue;

        const newStock = product.stock - item.quantity;

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: newStock },
        });

        // Registrar movimiento de inventario
        await tx.inventoryMovement.create({
          data: {
            product: { connect: { id: item.productId } },
            user: { connect: { id: userId } },
            type: 'SALIDA',
            quantity: item.quantity,
            previousStock: product.stock,
            newStock,
            reason: `Pedido completado ${order.orderNumber}`,
          },
        });
      }

      return updated;
    });

    return completedOrder;
  }

  async cancelOrder(id: string): Promise<Order> {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new Error('Pedido no encontrado');
    }

    if (order.status === 'CANCELADO') {
      throw new Error('El pedido ya está cancelado');
    }

    if (order.status === 'COMPLETADO') {
      throw new Error('No se puede cancelar un pedido completado');
    }

    return orderRepository.updateStatus(id, 'CANCELADO');
  }

  async deleteOrder(id: string): Promise<Order> {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new Error('Pedido no encontrado');
    }

    if (order.status === 'COMPLETADO') {
      throw new Error('No se puede eliminar un pedido completado');
    }

    return orderRepository.delete(id);
  }
}

export const orderService = new OrderService();
