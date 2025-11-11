import { Router } from 'express';
import authRoutes from './auth.routes';
import productRoutes from './product.routes';
import categoryRoutes from './category.routes';
import customerRoutes from './customer.routes';
import saleRoutes from './sale.routes';
import orderRoutes from './order.routes';
import inventoryRoutes from './inventory.routes';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'API System Devil funcionando correctamente' });
});

// Routes
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/customers', customerRoutes);
router.use('/sales', saleRoutes);
router.use('/orders', orderRoutes);
router.use('/inventory', inventoryRoutes);

export default router;
