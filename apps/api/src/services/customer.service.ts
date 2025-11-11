import { customerRepository } from '../repositories/customer.repository';
import type { Customer } from '@prisma/client';

interface CreateCustomerDTO {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  rfc?: string;
}

interface UpdateCustomerDTO {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  rfc?: string;
}

export class CustomerService {
  async createCustomer(data: CreateCustomerDTO): Promise<Customer> {
    // Si proporciona email, verificar que no exista
    if (data.email) {
      const existingCustomer = await customerRepository.findByEmail(data.email);
      if (existingCustomer) {
        throw new Error('Ya existe un cliente con ese email');
      }
    }

    return customerRepository.create(data);
  }

  async getCustomerById(id: string): Promise<Customer> {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw new Error('Cliente no encontrado');
    }
    return customer;
  }

  async getAllCustomers(searchTerm?: string): Promise<Customer[]> {
    return customerRepository.findAll(searchTerm);
  }

  async updateCustomer(id: string, data: UpdateCustomerDTO): Promise<Customer> {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw new Error('Cliente no encontrado');
    }

    // Si se cambia el email, verificar que no exista
    if (data.email && data.email !== customer.email) {
      const existingCustomer = await customerRepository.findByEmail(data.email);
      if (existingCustomer) {
        throw new Error('Ya existe un cliente con ese email');
      }
    }

    return customerRepository.update(id, data);
  }

  async deleteCustomer(id: string): Promise<Customer> {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw new Error('Cliente no encontrado');
    }

    // Verificar que no tenga ventas o pedidos
    if (customer.sales && customer.sales.length > 0) {
      throw new Error('No se puede eliminar un cliente con ventas registradas');
    }

    if (customer.orders && customer.orders.length > 0) {
      throw new Error('No se puede eliminar un cliente con pedidos registrados');
    }

    return customerRepository.delete(id);
  }
}

export const customerService = new CustomerService();
