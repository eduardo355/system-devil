import { Request, Response } from 'express';
import { productService } from '../services/product.service';
import { z } from 'zod';

const createProductSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  description: z.string().optional(),
  sku: z.string().min(1, 'El SKU es requerido'),
  price: z.number().positive('El precio debe ser positivo'),
  cost: z.number().positive('El costo debe ser positivo'),
  stock: z.number().int().min(0, 'El stock no puede ser negativo'),
  minStock: z.number().int().min(0).optional(),
  categoryId: z.string().min(1, 'La categoría es requerida'),
  imageUrl: z.string().url().optional(),
});

const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.number().positive().optional(),
  cost: z.number().positive().optional(),
  minStock: z.number().int().min(0).optional(),
  categoryId: z.string().min(1).optional(),
  imageUrl: z.string().url().optional(),
  isActive: z.boolean().optional(),
});

const adjustStockSchema = z.object({
  quantity: z.number().int().positive('La cantidad debe ser positiva'),
  reason: z.string().min(1, 'La razón es requerida'),
  type: z.enum(['ENTRADA', 'SALIDA', 'AJUSTE']),
});

export class ProductController {
  async create(req: Request, res: Response) {
    try {
      const data = createProductSchema.parse(req.body);
      const product = await productService.createProduct(data);
      res.status(201).json(product);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const { categoryId, isActive, searchTerm } = req.query;
      
      const filters: any = {};
      if (categoryId) filters.categoryId = categoryId as string;
      if (isActive !== undefined) filters.isActive = isActive === 'true';
      if (searchTerm) filters.searchTerm = searchTerm as string;

      const products = await productService.getAllProducts(filters);
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const product = await productService.getProductById(id);
      res.json(product);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  async getBySku(req: Request, res: Response) {
    try {
      const { sku } = req.params;
      const product = await productService.getProductBySku(sku);
      res.json(product);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  async getLowStock(req: Request, res: Response) {
    try {
      const products = await productService.getLowStockProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = updateProductSchema.parse(req.body);
      const product = await productService.updateProduct(id, data);
      res.json(product);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async adjustStock(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = adjustStockSchema.parse(req.body);
      const userId = (req as any).user.id;

      const product = await productService.adjustStock(
        id,
        data.quantity,
        userId,
        data.reason,
        data.type
      );
      res.json(product);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const product = await productService.deleteProduct(id);
      res.json({ message: 'Producto eliminado', product });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  async activate(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const product = await productService.activateProduct(id);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}

export const productController = new ProductController();
