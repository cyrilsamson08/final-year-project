import { Router } from 'express';
import { saveReport } from '../controllers/report.controller.js';
const router = Router();
router.post('/:id/report/download', saveReport);
export default router;