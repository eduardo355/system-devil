import { Router } from 'express';
import { productController } from '../controllers/product.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// CRUD de productos
router.post('/', productController.create.bind(productController));
router.get('/', productController.getAll.bind(productController));
router.get('/low-stock', productController.getLowStock.bind(productController));
router.get('/sku/:sku', productController.getBySku.bind(productController));
router.get('/:id', productController.getById.bind(productController));
router.put('/:id', productController.update.bind(productController));
router.delete('/:id', productController.delete.bind(productController));

// Gestión de stock
router.post('/:id/adjust-stock', productController.adjustStock.bind(productController));
router.post('/:id/activate', productController.activate.bind(productController));

export default router;
