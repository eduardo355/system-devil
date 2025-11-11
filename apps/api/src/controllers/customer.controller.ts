import { Request, Response } from 'express';
import { customerService } from '../services/customer.service';
import { z } from 'zod';

const createCustomerSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  rfc: z.string().optional(),
});

const updateCustomerSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  rfc: z.string().optional(),
});

export class CustomerController {
  async create(req: Request, res: Response) {
    try {
      const data = createCustomerSchema.parse(req.body);
      const customer = await customerService.createCustomer(data);
      res.status(201).json(customer);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(400).json({ error: error.message });
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const { searchTerm } = req.query;
      const customers = await customerService.getAllCustomers(searchTerm as string);
      res.json(customers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const customer = await customerService.getCustomerById(id);
      res.json(customer);
    } catch (error: any) {
      res.status(404).json({ error: error.message });
    }
  }

  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = updateCustomerSchema.parse(req.body);
      const customer = await customerService.updateCustomer(id, data);
      res.json(customer);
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
      const customer = await customerService.deleteCustomer(id);
      res.json({ message: 'Cliente eliminado', customer });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}

export const customerController = new CustomerController();
