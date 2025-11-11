import { categoryRepository } from '../repositories/category.repository';
import type { Category } from '@prisma/client';

interface CreateCategoryDTO {
  name: string;
  description?: string;
}

interface UpdateCategoryDTO {
  name?: string;
  description?: string;
}

export class CategoryService {
  async createCategory(data: CreateCategoryDTO): Promise<Category> {
    // Verificar que el nombre no exista
    const existingCategory = await categoryRepository.findByName(data.name);
    if (existingCategory) {
      throw new Error('La categoría ya existe');
    }

    return categoryRepository.create(data);
  }

  async getCategoryById(id: string): Promise<Category> {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new Error('Categoría no encontrada');
    }
    return category;
  }

  async getAllCategories(): Promise<Category[]> {
    return categoryRepository.findAll();
  }

  async updateCategory(id: string, data: UpdateCategoryDTO): Promise<Category> {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new Error('Categoría no encontrada');
    }

    // Si se cambia el nombre, verificar que no exista
    if (data.name && data.name !== category.name) {
      const existingCategory = await categoryRepository.findByName(data.name);
      if (existingCategory) {
        throw new Error('Ya existe una categoría con ese nombre');
      }
    }

    return categoryRepository.update(id, data);
  }

  async deleteCategory(id: string): Promise<Category> {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new Error('Categoría no encontrada');
    }

    // Verificar que no tenga productos
    if (category.products && category.products.length > 0) {
      throw new Error('No se puede eliminar una categoría con productos asociados');
    }

    return categoryRepository.delete(id);
  }
}

export const categoryService = new CategoryService();
