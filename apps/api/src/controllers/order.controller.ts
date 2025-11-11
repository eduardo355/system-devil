import { Request, Response } from 'express';
import { orderService } from '../services/order.service';
import { z } from 'zod';

const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
});

const createOrderSchema = z.object({
  customerId: z.string().min(1, 'El cliente es requerido'),
  items: z.array(orderItemSchema).min(1, 'Debe incluir al menos un producto'),
  notes: z.string().optional(),
  deliveryDate: z.string().optional(),
});

const updateOrderSchema = z.object({
  notes: z.string().optional(),
  deliveryDate: z.string().optional(),
  status: z.enum(['PENDIENTE', 'EN_PROCESO', 'COMPLETADO', 'CANCELADO']).optional(),
});

export class OrderController {
  async create(req: Request, res: Response) {
    try {
      const data = createOrderSchema.parse(req.body);
      const userId = (req as any).user.id;

      const order = await orderService.createOrder({
        ...data,
        userId,
        deliveryDate: data.deliveryDate ? new Date(data.deliveryDate) : undefined,
      });

      res.status(201).json(order);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const { customerId, status, startDate, endDate } = req.query;
      const user = (req as any).user;

      const filters: any = {};

      // Si no es admin, solo ver sus propios pedidos
      if (user.role !== 'ADMIN') {
        filters.userId = user.id;
      }

      if (customerId) filters.customerId = customerId as string;
      if (status) filters.status = status as any;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const orders = await orderService.getAllOrders(filters);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const order = await orderService.getOrderById(id);
      res.json(order);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  async getByOrderNumber(req: Request, res: Response) {
    try {
      const { orderNumber } = req.params;
      const order = await orderService.getOrderByOrderNumber(orderNumber);
      res.json(order);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = updateOrderSchema.parse(req.body);

      const updateData: any = { ...data };
      if (data.deliveryDate) {
        updateData.deliveryDate = new Date(data.deliveryDate);
      }

      const order = await orderService.updateOrder(id, updateData);
      res.json(order);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({ error: 'El estado es requerido' });
      }

      const order = await orderService.updateOrderStatus(id, status);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async complete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).user.id;

      const order = await orderService.completeOrder(id, userId);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async cancel(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const order = await orderService.cancelOrder(id);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const order = await orderService.deleteOrder(id);
      res.json({ message: 'Pedido eliminado', order });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}

export const orderController = new OrderController();
