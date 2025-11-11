import { Request, Response } from 'express';
import { inventoryService } from '../services/inventory.service';
import { z } from 'zod';

const createMovementSchema = z.object({
  productId: z.string().min(1, 'El producto es requerido'),
  type: z.enum(['ENTRADA', 'SALIDA', 'AJUSTE']),
  quantity: z.number().int().positive('La cantidad debe ser positiva'),
  reason: z.string().min(1, 'La razón es requerida'),
});

export class InventoryController {
  async createMovement(req: Request, res: Response) {
    try {
      const data = createMovementSchema.parse(req.body);
      const userId = (req as any).user.id;

      const movement = await inventoryService.createMovement({
        ...data,
        userId,
      });

      res.status(201).json(movement);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async getMovements(req: Request, res: Response) {
    try {
      const { productId, type, startDate, endDate } = req.query;

      const filters: any = {};
      if (productId) filters.productId = productId as string;
      if (type) filters.type = type as any;
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const movements = await inventoryService.getMovements(filters);
      res.json(movements);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getMovementsByProduct(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const { limit } = req.query;

      const movements = await inventoryService.getMovementsByProduct(
        productId,
        limit ? parseInt(limit as string) : undefined
      );

      res.json(movements);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getStatus(req: Request, res: Response) {
    try {
      const status = await inventoryService.getInventoryStatus();
      res.json(status);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAlerts(req: Request, res: Response) {
    try {
      const alerts = await inventoryService.getLowStockAlerts();
      res.json(alerts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getReport(req: Request, res: Response) {
    try {
      const { categoryId, searchTerm } = req.query;

      const report = await inventoryService.getInventoryReport({
        categoryId: categoryId as string,
        searchTerm: searchTerm as string,
      });

      res.json(report);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}

export const inventoryController = new InventoryController();
