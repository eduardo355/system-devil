import { Router } from 'express';
import { inventoryController } from '../controllers/inventory.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

router.post('/movements', inventoryController.createMovement.bind(inventoryController));
router.get('/movements', inventoryController.getMovements.bind(inventoryController));
router.get('/movements/product/:productId', inventoryController.getMovementsByProduct.bind(inventoryController));
router.get('/status', inventoryController.getStatus.bind(inventoryController));
router.get('/alerts', inventoryController.getAlerts.bind(inventoryController));
router.get('/report', inventoryController.getReport.bind(inventoryController));

export default router;
