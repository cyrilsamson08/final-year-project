// ============================================
// Auth Controller
// ============================================
import { authService } from '../services/auth.service.js';

export const authController = {

    // ===========================================
    // POST /api/auth/login
    // ===========================================
    async login(req, res) {
        try {
            const { email, password } = req.body;
            console.log(`\n[AUTH CTRL] login() — email: ${email}`);

            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    error: { code: 'VALIDATION_ERROR', message: 'Email and password are required' },
                });
            }

            const result = await authService.login(email, password);

            console.log(`[AUTH CTRL] login SUCCESS — user: ${result.user.email}`);
            res.json({ success: true, data: result, message: 'Login successful' });

        } catch (error) {
            console.error(`[AUTH CTRL] login ERROR:`, error);
            const status = error.status || 500;
            res.status(status).json({
                success: false,
                error: {
                    code: 'AUTH_ERROR',
                    message: error.message || 'Authentication failed',
                },
            });
        }
    },

    // ===========================================
    // POST /api/auth/register
    // ===========================================
    async register(req, res) {
        try {
            const { name, email, password, role } = req.body;
            console.log(`\n[AUTH CTRL] register() — body:`, { name, email, role });

            if (!name || !email || !password) {
                return res.status(400).json({
                    success: false,
                    error: { code: 'VALIDATION_ERROR', message: 'Name, email and password are required' },
                });
            }

            const result = await authService.register(name, email, password, role);

            console.log(`[AUTH CTRL] register SUCCESS — user: ${result.user.email}`);
            res.status(201).json({
                success: true,
                data: result,
                message: 'Account created successfully',
            });

        } catch (error) {
            console.error(`[AUTH CTRL] register ERROR:`, error);
            const status = error.status || 500;
            res.status(status).json({
                success: false,
                error: {
                    code: 'AUTH_ERROR',
                    message: error.message || 'Registration failed',
                },
            });
        }
    },

    // ===========================================
    // GET /api/auth/me  (protected)
    // ===========================================
    async me(req, res) {
        res.json({ success: true, data: { user: req.user } });
    },
};