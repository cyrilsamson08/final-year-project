import { Router } from 'express';
import { analyzeProject, getRecommendations } from '../controllers/analysis.controller.js';
const router = Router();
router.post('/:id/analyze', analyzeProject);
router.post('/:id/recommendations', getRecommendations);
export default router;