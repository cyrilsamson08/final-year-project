import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/index.js';

const genAI = new GoogleGenerativeAI(config.geminiApiKey || process.env.GEMINI_API_KEY || 'fake_key');
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });

// Advanced timeout wrapper
const withTimeout = (promise, ms = 30000) => {
    return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('AI Request Timeout')), ms))
    ]);
};

// Auto-retry helper
async function autoRetry(fn, retries = 3) {
    for (let i = 0; i < retries; i++) {
        try { return await fn(); }
        catch (e) { if (i === retries - 1) throw e; }
    }
}

export const geminiService = {
    async analyzeEngineering(projectData) {
        return autoRetry(async () => {
            const prompt = `Analyze the following engineering component data: ${JSON.stringify(projectData)}. Provide a JSON response evaluating structurally sound parameters, known failure vectors, and overall integrity score.`;
            const result = await withTimeout(model.generateContent(prompt));
            return result.response.text();
        });
    },

    async analyzeTextile(projectData) {
        return autoRetry(async () => {
            const prompt = `Analyze this textile fabric dataset: ${JSON.stringify(projectData)}. Provide a JSON response highlighting tensile strength variations, weaving anomalies, and color drift consistency.`;
            const result = await withTimeout(model.generateContent(prompt));
            return result.response.text();
        });
    },

    async generateRecommendations(analysisData, domain) {
        return autoRetry(async () => {
            const prompt = `Given this analysis: ${JSON.stringify(analysisData)} for domain ${domain}. Generate 3 targeted actionable recommendations directly addressing the core faults detected. Ensure format is JSON string array.`;
            const result = await withTimeout(model.generateContent(prompt));
            return result.response.text();
        });
    },

    async generateReportSummary(projectId) {
        return autoRetry(async () => {
            const prompt = `Generate a highly professional executive summary for enterprise R&D report for Project ID: ${projectId}`;
            const result = await withTimeout(model.generateContent(prompt));
            return result.response.text();
        });
    },

    async getStream(prompt) {
        try {
            return await model.generateContentStream(prompt);
        } catch (error) {
            console.error('Gemini Stream Error:', error);
            throw error;
        }
    }
};
