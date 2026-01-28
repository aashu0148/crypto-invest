import { Router } from 'express';
import { userController } from '../controllers/index.js';

const router = Router();

// GET /api/user/:walletAddress/investments - Get user's investments
router.get('/:walletAddress/investments', userController.getInvestments);

export default router;

