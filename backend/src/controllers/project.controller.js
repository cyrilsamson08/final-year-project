import { sheetsService } from '../services/googleSheets.service.js';
export const createProject = async (req, res) => {
  try { const result = await sheetsService.createProject(req.body); res.json(result); } catch (e) { res.status(500).json({ error: e.message }); }
};

export const uploadProjectImage = async (req, res) => {
  try {
    if (!req.file) throw new Error('No file uploaded');
    const imageUrl = `/uploads/${req.file.filename}`;

    // Push URL implicitly to DB if ID is present
    if (req.params.id && req.params.id !== 'undefined') {
      await sheetsService.updateProject(req.params.id, { imageUrl });
    }

    res.json({ success: true, imageUrl });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

export const getUserProjects = async (req, res) => {
  try { const result = await sheetsService.getUserProjects(req.params.userId); res.json(result); } catch (e) { res.status(500).json({ error: e.message }); }
};
export const getProjectById = async (req, res) => {
  try { const result = await sheetsService.getProjectById(req.params.id); res.json(result); } catch (e) { res.status(500).json({ error: e.message }); }
};
export const updateProject = async (req, res) => {
  try { const result = await sheetsService.updateProject(req.params.id, req.body); res.json(result); } catch (e) { res.status(500).json({ error: e.message }); }
};