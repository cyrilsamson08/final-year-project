import { Router } from 'express';
import { createProject, getUserProjects, getProjectById, updateProject, uploadProjectImage } from '../controllers/project.controller.js';
import { upload } from '../middleware/upload.middleware.js';

const router = Router();
router.post('/', createProject);
router.post('/:id/upload', upload.single('image'), uploadProjectImage);
router.get('/:userId', getUserProjects);
router.get('/detail/:id', getProjectById);
router.put('/:id', updateProject);
export default router;