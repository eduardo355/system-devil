import { productRepository } from '../repositories/product.repository';
import { inventoryRepository } from '../repositories/inventory.repository';
import type { Product } from '@prisma/client';

interface CreateProductDTO {
  name: string;
  description?: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  minStock?: number;
  categoryId: string;
  imageUrl?: string;
}

interface UpdateProductDTO {
  name?: string;
  description?: string;
  price?: number;
  cost?: number;
  minStock?: number;
  categoryId?: string;
  imageUrl?: string;
  isActive?: boolean;
}

export class ProductService {
  async createProduct(data: CreateProductDTO): Promise<Product> {
    // Verificar que el SKU no exista
    const existingProduct = await productRepository.findBySku(data.sku);
    if (existingProduct) {
      throw new Error('El SKU ya existe');
    }

    const product = await productRepository.create({
      name: data.name,
      description: data.description,
      sku: data.sku,
      price: data.price,
      cost: data.cost,
      stock: data.stock,
      minStock: data.minStock || 5,
      category: {
        connect: { id: data.categoryId },
      },
      imageUrl: data.imageUrl,
    });

    return product;
  }

  async getProductById(id: string): Promise<Product> {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new Error('Producto no encontrado');
    }
    return product;
  }

  async getProductBySku(sku: string): Promise<Product> {
    const product = await productRepository.findBySku(sku);
    if (!product) {
      throw new Error('Producto no encontrado');
    }
    return product;
  }

  async getAllProducts(filters?: {
    categoryId?: string;
    isActive?: boolean;
    searchTerm?: string;
  }): Promise<Product[]> {
    return productRepository.findAll(filters);
  }

  async getLowStockProducts(): Promise<Product[]> {
    return productRepository.findLowStock();
  }

  async updateProduct(id: string, data: UpdateProductDTO): Promise<Product> {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    const updateData: any = { ...data };

    if (data.categoryId) {
      updateData.category = {
        connect: { id: data.categoryId },
      };
      delete updateData.categoryId;
    }

    return productRepository.update(id, updateData);
  }

  async adjustStock(
    productId: string,
    quantity: number,
    userId: string,
    reason: string,
    type: 'ENTRADA' | 'SALIDA' | 'AJUSTE'
  ): Promise<Product> {
    const product = await productRepository.findById(productId);
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    const previousStock = product.stock;
    const newStock = type === 'SALIDA' ? previousStock - quantity : previousStock + quantity;

    if (newStock < 0) {
      throw new Error('Stock insuficiente');
    }

    // Actualizar stock
    const updatedProduct = await productRepository.update(productId, {
      stock: newStock,
    });

    // Registrar movimiento de inventario
    await inventoryRepository.createMovement({
      product: { connect: { id: productId } },
      user: { connect: { id: userId } },
      type,
      quantity: Math.abs(quantity),
      previousStock,
      newStock,
      reason,
    });

    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<Product> {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    // Soft delete: solo marcarlo como inactivo
    return productRepository.softDelete(id);
  }

  async activateProduct(id: string): Promise<Product> {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new Error('Producto no encontrado');
    }

    return productRepository.update(id, { isActive: true });
  }
}

export const productService = new ProductService();
