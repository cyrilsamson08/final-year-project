const fs = require('fs');
const path = require('path');

const projectRoutes = `import { Router } from 'express';
import { createProject, getUserProjects, getProjectById, updateProject } from '../controllers/project.controller.js';
const router = Router();
router.post('/', createProject);
router.get('/:userId', getUserProjects);
router.get('/detail/:id', getProjectById);
router.put('/:id', updateProject);
export default router;`;

const projectController = `import { sheetsService } from '../services/googleSheets.service.js';
export const createProject = async (req, res) => {
  try { const result = await sheetsService.createProject(req.body); res.json(result); } catch (e) { res.status(500).json({error: e.message}); }
};
export const getUserProjects = async (req, res) => {
  try { const result = await sheetsService.getUserProjects(req.params.userId); res.json(result); } catch (e) { res.status(500).json({error: e.message}); }
};
export const getProjectById = async (req, res) => {
  try { const result = await sheetsService.getProjectById(req.params.id); res.json(result); } catch (e) { res.status(500).json({error: e.message}); }
};
export const updateProject = async (req, res) => {
  try { const result = await sheetsService.updateProject(req.params.id, req.body); res.json(result); } catch (e) { res.status(500).json({error: e.message}); }
};`;

const analysisRoutes = `import { Router } from 'express';
import { analyzeProject, getRecommendations } from '../controllers/analysis.controller.js';
const router = Router();
router.post('/:id/analyze', analyzeProject);
router.post('/:id/recommendations', getRecommendations);
export default router;`;

const analysisController = `import { sheetsService } from '../services/googleSheets.service.js';
export const analyzeProject = async (req, res) => {
  try { const result = await sheetsService.saveAnalysis(req.body); res.json(result); } catch (e) { res.status(500).json({error: e.message}); }
};
export const getRecommendations = async (req, res) => {
  try { res.json({ success: true, recommendations: ['Mock recommendation'] }); } catch (e) { res.status(500).json({error: e.message}); }
};`;

// Add placeholders for rest
const blankRoute = `import { Router } from 'express';\nconst router = Router();\nexport default router;`;
const blankController = `export default {};`;

fs.writeFileSync('src/routes/project.routes.js', projectRoutes);
fs.writeFileSync('src/controllers/project.controller.js', projectController);
fs.writeFileSync('src/routes/analysis.routes.js', analysisRoutes);
fs.writeFileSync('src/controllers/analysis.controller.js', analysisController);

// Re-write others as blank routers to avoid ERR_MODULE_NOT_FOUND
['opencv', 'cad', 'simulation', 'certificate', 'report'].forEach(name => {
    fs.writeFileSync(`src/routes/${name}.routes.js`, blankRoute);
    fs.writeFileSync(`src/controllers/${name}.controller.js`, blankController);
});
console.log("Written controllers and routes.");
