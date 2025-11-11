import { Router } from 'express';
import { saleController } from '../controllers/sale.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

router.post('/', saleController.create.bind(saleController));
router.get('/', saleController.getAll.bind(saleController));
router.get('/daily', saleController.getDailySales.bind(saleController));
router.get('/reports', saleController.getSalesReport.bind(saleController));
router.get('/number/:saleNumber', saleController.getBySaleNumber.bind(saleController));
router.get('/:id', saleController.getById.bind(saleController));
router.post('/:id/cancel', saleController.cancel.bind(saleController));

export default router;
