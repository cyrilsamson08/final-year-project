import { Router } from 'express';
import { generateCAD } from '../controllers/cad.controller.js';
const router = Router();
router.post('/:id/generate-cad', generateCAD);
export default router;