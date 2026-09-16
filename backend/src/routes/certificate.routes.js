import { Router } from 'express';
import { generateCertificate } from '../controllers/certificate.controller.js';
const router = Router();
router.post('/:id/certificate', generateCertificate);
export default router;