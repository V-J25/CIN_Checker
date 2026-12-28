import { Router } from 'express';
import { getHealth, validateIdentifiers } from '../controllers/validateController.js';

const router = Router();

router.get('/health', getHealth);
router.post('/validate', validateIdentifiers);

export default router;
