import { Router } from 'express';
import { stats } from '../controllers/statsController.js';
import { protect } from '../middleware/authMiddleware.js';
const r = Router();
r.get('/', protect, stats);
export default r;
