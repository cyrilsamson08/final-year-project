import { sheetsService } from '../services/googleSheets.service.js';
import { geminiService } from '../services/gemini.service.js';
import { opencvService } from '../services/opencv.service.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const analyzeProject = async (req, res) => {
  const { id, domain, imageUrl, projectData } = req.body;
  try {
    let cvResults;
    let geminiResponse;

    // Map mock client URLs to real server payload URLs if required
    const safeImagePath = imageUrl && imageUrl.startsWith('/') ? path.join(__dirname, '../../', imageUrl) : '';

    if (domain === 'Engineering') {
      cvResults = await opencvService.analyzeEngineeringImage(safeImagePath);
      geminiResponse = await geminiService.analyzeEngineering(projectData);
    } else {
      cvResults = await opencvService.analyzeTextileImage(safeImagePath);
      geminiResponse = await geminiService.analyzeTextile(projectData);
    }

    const analysisPayload = {
      projectId: id,
      domain,
      geminiResponse: geminiResponse,
      opencvResults: JSON.stringify(cvResults.faults),
      recommendations: '',
      analyzedAt: new Date().toISOString()
    };

    await sheetsService.saveAnalysis(analysisPayload);
    res.json({ success: true, analysis: analysisPayload, processedImage: cvResults.processedImageUrl });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

export const getRecommendations = async (req, res) => {
  try {
    const result = await geminiService.generateRecommendations(req.body.analysisData, req.body.domain);
    res.json({ success: true, recommendations: result });
  } catch (e) { res.status(500).json({ error: e.message }); }
};