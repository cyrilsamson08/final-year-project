// ============================================
// Backend Configuration
// ============================================
import dotenv from 'dotenv';
dotenv.config();

export const config = {
    port: process.env.PORT || 3001,
    nodeEnv: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    gasWebAppUrl: process.env.GAS_WEB_APP_URL || '',
    gasSecretToken: process.env.GAS_SECRET_TOKEN || '',
    googleSheetId: process.env.GOOGLE_SHEET_ID || '',
    opencvConfidence: parseFloat(process.env.OPENCV_CONFIDENCE_THRESHOLD || '0.7'),
};
