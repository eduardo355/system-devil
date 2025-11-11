import { Router } from 'express';
import { orderController } from '../controllers/order.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

router.post('/', orderController.create.bind(orderController));
router.get('/', orderController.getAll.bind(orderController));
router.get('/number/:orderNumber', orderController.getByOrderNumber.bind(orderController));
router.get('/:id', orderController.getById.bind(orderController));
router.put('/:id', orderController.update.bind(orderController));
router.put('/:id/status', orderController.updateStatus.bind(orderController));
router.post('/:id/complete', orderController.complete.bind(orderController));
router.post('/:id/cancel', orderController.cancel.bind(orderController));
router.delete('/:id', orderController.delete.bind(orderController));

export default router;
