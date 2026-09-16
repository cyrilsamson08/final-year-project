import { Router } from 'express';
import { runSimulation } from '../controllers/simulation.controller.js';
const router = Router();
router.post('/:id/simulate', runSimulation);
export default router;