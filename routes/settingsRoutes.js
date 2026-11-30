import { Router } from 'express';
import { getAll, saveOne } from '../controllers/settingsController.js';
import { protect } from '../middleware/authMiddleware.js';
const r = Router();
r.get('/', getAll);
r.put('/:key', protect, saveOne);
export default r;
