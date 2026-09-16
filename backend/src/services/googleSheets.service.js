// ============================================
// Google Sheets Service — Apps Script Bridge
// ============================================
import axios from 'axios';
import { config } from '../config/index.js';

// ---- Startup validation ----
console.log('\n[GAS SERVICE] Initialising...');
console.log(`[GAS SERVICE] URL      : ${config.gasWebAppUrl ? config.gasWebAppUrl.slice(0, 70) + '...' : '❌ NOT SET'}`);
console.log(`[GAS SERVICE] Token    : ${config.gasSecretToken ? config.gasSecretToken.slice(0, 4) + '*'.repeat(Math.max(0, config.gasSecretToken.length - 4)) : '❌ NOT SET'} (${config.gasSecretToken?.length ?? 0} chars)`);
console.log(`[GAS SERVICE] Sheet ID : ${config.googleSheetId || '❌ NOT SET'}`);

if (!config.gasWebAppUrl) {
    console.error('[GAS SERVICE] ❌ FATAL: GAS_WEB_APP_URL is not set in backend/.env');
}
if (!config.gasSecretToken) {
    console.error('[GAS SERVICE] ❌ FATAL: GAS_SECRET_TOKEN is not set in backend/.env');
}

// ============================================
// Core GAS Caller
// ============================================

export async function callGAS(action, payload = {}) {
    if (!config.gasWebAppUrl) {
        throw new Error('GAS_WEB_APP_URL is not configured. Check backend/.env');
    }
    if (!config.gasSecretToken) {
        throw new Error('GAS_SECRET_TOKEN is not configured. Check backend/.env');
    }

    const requestBody = {
        action,
        secret: config.gasSecretToken,
        ...payload,
    };

    console.log(`\n[GAS ▶] ========== ${action.toUpperCase()} ==========`);
    console.log(`[GAS ▶] URL    : ${config.gasWebAppUrl.slice(0, 70)}...`);
    console.log(`[GAS ▶] Action : ${action}`);
    console.log(`[GAS ▶] Secret : ${config.gasSecretToken.slice(0, 4)}... (${config.gasSecretToken.length} chars)`);
    console.log(`[GAS ▶] Payload keys : ${Object.keys(requestBody).join(', ')}`);

    try {
        const response = await axios.post(config.gasWebAppUrl, requestBody, {
            headers: { 'Content-Type': 'application/json' },
            timeout: 30000,
            maxRedirects: 5,
        });

        console.log(`[GAS ◀] Status : ${response.status}`);
        console.log(`[GAS ◀] Data   :`, JSON.stringify(response.data));

        const data = response.data;

        // Detect secret token mismatch — gives actionable error immediately
        if (data && data.success === false && data.error === 'Invalid secret token') {
            console.error(`[GAS ◀] ❌ SECRET TOKEN MISMATCH!`);
            console.error(`[GAS ◀]    Backend sends : "${config.gasSecretToken}"`);
            console.error(`[GAS ◀]    Check Code.gs SECRET_TOKEN matches exactly.`);
            throw new Error('GAS rejected the request: Invalid secret token. Verify GAS_SECRET_TOKEN in backend/.env matches Code.gs.');
        }

        // Detect other GAS-level errors
        if (data && data.success === false && data.error) {
            console.warn(`[GAS ◀] ⚠️  GAS returned error: ${data.error}`);
        }

        return data;

    } catch (error) {
        if (error.response) {
            console.error(`[GAS ✗] HTTP ${error.response.status} from GAS [${action}]`);
            console.error(`[GAS ✗] Response:`, error.response.data);
        } else if (error.request) {
            console.error(`[GAS ✗] No response from GAS [${action}] — timeout or network error`);
            console.error(`[GAS ✗] Message:`, error.message);
        } else {
            console.error(`[GAS ✗] Error [${action}]:`, error.message);
        }
        throw error instanceof Error ? error : new Error(`GAS call failed [${action}]: ${error.message}`);
    }
}

// ============================================
// Google Sheets Service — All Actions
// ============================================

export const sheetsService = {

    // ---- Users ----
    findUserByEmail: (email) => callGAS('findUserByEmail', { email }),
    createUser:      (userData) => callGAS('createUser', { userData }),
    getUsers:        () => callGAS('getUsers'),

    // ---- Projects ----
    createProject:   (projectData) => callGAS('createProject', { projectData }),
    getUserProjects: (userId) => callGAS('getUserProjects', { userId }),
    getProjectById:  (projectId) => callGAS('getProjectById', { projectId }),
    updateProject:   (projectId, data) => callGAS('updateProject', { projectId, data }),

    // ---- Analysis / Reports / Certificates ----
    saveAnalysis:    (analysisData) => callGAS('saveAnalysis', { analysisData }),
    saveCertificate: (certData) => callGAS('saveCertificate', { certData }),
    saveReport:      (reportData) => callGAS('saveReport', { reportData }),
};
