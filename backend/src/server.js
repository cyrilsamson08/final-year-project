// ============================================
// Backend Server — Entry Point
// ============================================
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import authRoutes from './routes/auth.routes.js';
import projectRoutes from './routes/project.routes.js';
import analysisRoutes from './routes/analysis.routes.js';
import opencvRoutes from './routes/opencv.routes.js';
import cadRoutes from './routes/cad.routes.js';
import simulationRoutes from './routes/simulation.routes.js';
import certificateRoutes from './routes/certificate.routes.js';
import reportRoutes from './routes/report.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from backend/ directory (one level above src/)
dotenv.config({ path: join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3001;

// ---- Middleware ----
app.use(helmet());
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api', limiter);

// Static files
app.use('/uploads', express.static(join(__dirname, '..', 'uploads')));
app.use('/reports', express.static(join(__dirname, '..', 'reports')));

// ---- Routes ----
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/opencv', opencvRoutes);
app.use('/api/cad', cadRoutes);
app.use('/api/simulation', simulationRoutes);
app.use('/api/certificate', certificateRoutes);
app.use('/api/report', reportRoutes);

// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0' });
});

// ---- Error Handler ----
app.use((err, _req, res, _next) => {
    console.error('Server Error:', err);
    res.status(err.status || 500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: err.message || 'Internal server error' },
    });
});

// ---- Start Server ----
app.listen(PORT, () => {
    console.log(`🚀 AI R&D Platform Backend running on http://localhost:${PORT}`);
    console.log(`📋 Health check: http://localhost:${PORT}/api/health`);

    // ---- Environment Validation ----
    const gasUrl = process.env.GAS_WEB_APP_URL;
    const gasToken = process.env.GAS_SECRET_TOKEN;
    const sheetId = process.env.GOOGLE_SHEET_ID;

    if (gasUrl && gasToken && sheetId) {
        console.log('✅ Environment loaded');
        console.log('✅ Google Sheets connected (GAS_WEB_APP_URL set)');
        console.log('✅ Mock database removed — using deployed Apps Script');
        console.log(`   GAS URL  : ${gasUrl.slice(0, 60)}...`);
        console.log(`   Sheet ID : ${sheetId}`);
        console.log(`   Token    : ${'*'.repeat(gasToken.length)}`);
    } else {
        console.warn('⚠️  One or more GAS environment variables are missing!');
        if (!gasUrl)    console.warn('   ❌ GAS_WEB_APP_URL is not set');
        if (!gasToken)  console.warn('   ❌ GAS_SECRET_TOKEN is not set');
        if (!sheetId)   console.warn('   ❌ GOOGLE_SHEET_ID is not set');
    }
});

export default app;
