import { prisma } from '../config/database';
import type { Customer, Prisma } from '@prisma/client';

export class CustomerRepository {
  async create(data: Prisma.CustomerCreateInput): Promise<Customer> {
    return prisma.customer.create({
      data,
    });
  }

  async findById(id: string): Promise<Customer | null> {
    return prisma.customer.findUnique({
      where: { id },
      include: {
        sales: {
          take: 10,
          orderBy: {
            createdAt: 'desc',
          },
        },
        orders: {
          take: 10,
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
  }

  async findByEmail(email: string): Promise<Customer | null> {
    return prisma.customer.findUnique({
      where: { email },
    });
  }

  async findAll(searchTerm?: string): Promise<Customer[]> {
    const where: Prisma.CustomerWhereInput = {};

    if (searchTerm) {
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
        { phone: { contains: searchTerm, mode: 'insensitive' } },
        { rfc: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    return prisma.customer.findMany({
      where,
      orderBy: {
        name: 'asc',
      },
    });
  }

  async update(id: string, data: Prisma.CustomerUpdateInput): Promise<Customer> {
    return prisma.customer.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<Customer> {
    return prisma.customer.delete({
      where: { id },
    });
  }
}

export const customerRepository = new CustomerRepository();
