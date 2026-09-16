import { sheetsService } from '../services/googleSheets.service.js';
import { geminiService } from '../services/gemini.service.js';

export const generateCertificate = async (req, res) => {
    try {
        const { projectId, ...certData } = req.body;
        // In a real scenario we'd use PDFKit here, but frontend handles the React-PDF render.
        // Backend just saves the record and invokes Gemini to write a summary context if missing.

        const summary = await geminiService.generateReportSummary(projectId);
        const payload = { projectId, summary, ...certData };

        await sheetsService.saveCertificate(payload);
        res.json({ success: true, certificate: payload });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};