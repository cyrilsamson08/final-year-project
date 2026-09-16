import { sheetsService } from '../services/googleSheets.service.js';

export const generateCAD = async (req, res) => {
    try {
        const { id, domain } = req.body;
        // Mock heavy CAD params compute
        const params = domain === 'Engineering'
            ? { type: 'cylinder', radius: 4, height: 10, segments: 32 }
            : { type: 'torus', radius: 3, tube: 0.8, radialSegments: 16, tubularSegments: 100 };

        res.json({ success: true, cadParams: params });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};