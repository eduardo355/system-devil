import { Request, Response } from 'express';
import { saleService } from '../services/sale.service';
import { z } from 'zod';

const saleItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
});

const createSaleSchema = z.object({
  customerId: z.string().optional(),
  items: z.array(saleItemSchema).min(1, 'Debe incluir al menos un producto'),
  paymentMethod: z.enum(['EFECTIVO', 'TARJETA', 'TRANSFERENCIA']),
  tax: z.number().min(0).optional(),
});

export class SaleController {
  async create(req: Request, res: Response) {
    try {
      const data = createSaleSchema.parse(req.body);
      const userId = (req as any).user.id;

      const sale = await saleService.createSale({
        ...data,
        userId,
      });

      res.status(201).json(sale);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const { customerId, startDate, endDate } = req.query;
      const user = (req as any).user;

      const filters: any = {};
      
      // Si no es admin, solo ver sus propias ventas
      if (user.role !== 'ADMIN') {
        filters.userId = user.id;
      }

      if (customerId) filters.customerId = customerId as string;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const sales = await saleService.getAllSales(filters);
      res.json(sales);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const sale = await saleService.getSaleById(id);
      res.json(sale);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  async getBySaleNumber(req: Request, res: Response) {
    try {
      const { saleNumber } = req.params;
      const sale = await saleService.getSaleBySaleNumber(saleNumber);
      res.json(sale);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  async getDailySales(req: Request, res: Response) {
    try {
      const { date } = req.query;
      const targetDate = date ? new Date(date as string) : undefined;
      const sales = await saleService.getDailySales(targetDate);
      res.json(sales);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getSalesReport(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({ 
          error: 'Se requieren las fechas de inicio y fin' 
        });
      }

      const report = await saleService.getSalesReport(
        new Date(startDate as string),
        new Date(endDate as string)
      );

      res.json(report);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async cancel(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).user.id;

      const sale = await saleService.cancelSale(id, userId);
      res.json(sale);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}

export const saleController = new SaleController();
