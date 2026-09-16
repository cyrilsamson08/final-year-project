import { sheetsService } from '../services/googleSheets.service.js';

export const saveReport = async (req, res) => {
    try {
        const payload = req.body;
        await sheetsService.saveReport(payload);
        res.json({ success: true, message: 'Report saved to database' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};