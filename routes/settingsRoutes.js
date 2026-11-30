import { Router } from 'express';
import { getAll, getOne, saveOne } from '../controllers/settingsController.js';
import { protect } from '../middleware/authMiddleware.js';
const r = Router();
r.get('/', getAll);
r.get('/:key', getOne);
r.put('/:key', protect, saveOne);
export default r;
