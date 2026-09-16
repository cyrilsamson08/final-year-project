// ============================================
// Auth Service — Business Logic
// ============================================
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { sheetsService } from './googleSheets.service.js';
import { v4 as uuidv4 } from 'uuid';

// ---- JWT helper ----
function generateToken(user) {
    console.log(`[AUTH SERVICE] generateToken() for user: ${user.email}`);
    const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name, role: user.role },
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn },
    );
    console.log(`[AUTH SERVICE] JWT generated (${token.length} chars)`);
    return token;
}

export const authService = {

    // ===========================================
    // LOGIN
    // ===========================================
    async login(email, password) {
        console.log(`\n[AUTH SERVICE] login() — email: ${email}`);

        // 1. Look up user
        const result = await sheetsService.findUserByEmail(email);
        console.log(`[AUTH SERVICE] findUserByEmail result:`, result);

        if (!result || !result.success || !result.user) {
            console.log(`[AUTH SERVICE] login FAILED — user not found`);
            throw { status: 401, message: 'Invalid email or password' };
        }

        const user = result.user;
        console.log(`[AUTH SERVICE] User found: ${user.name} | role: ${user.role}`);

        // 2. Verify password
        const isValid = await bcrypt.compare(password, user.passwordHash);
        console.log(`[AUTH SERVICE] Password valid: ${isValid}`);

        if (!isValid) {
            throw { status: 401, message: 'Invalid email or password' };
        }

        // 3. Generate JWT
        const token = generateToken(user);
        console.log(`[AUTH SERVICE] login SUCCESS for: ${email}`);

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role || 'researcher',
                department: user.department || '',
                createdAt: user.createdAt,
            },
            token,
        };
    },

    // ===========================================
    // REGISTER
    // ===========================================
    async register(name, email, password, role = 'researcher') {
        console.log(`\n[AUTH SERVICE] register() — name: ${name} | email: ${email} | role: ${role}`);

        // 1. Check if user already exists
        console.log(`[AUTH SERVICE] Step 1: checking existing user...`);
        const existing = await sheetsService.findUserByEmail(email);
        console.log(`[AUTH SERVICE] findUserByEmail result:`, existing);

        if (existing && existing.success && existing.user) {
            console.log(`[AUTH SERVICE] ❌ User already exists: ${email}`);
            throw { status: 409, message: 'User with this email already exists' };
        }
        console.log(`[AUTH SERVICE] Step 1: user does not exist — continuing`);

        // 2. Hash password
        console.log(`[AUTH SERVICE] Step 2: hashing password...`);
        const passwordHash = await bcrypt.hash(password, 12);
        console.log(`[AUTH SERVICE] Step 2: password hashed (${passwordHash.length} chars)`);

        // 3. Build user object
        const userData = {
            id: uuidv4(),
            name,
            email,
            passwordHash,
            role,
            department: '',
            createdAt: new Date().toISOString(),
        };
        console.log(`[AUTH SERVICE] Step 3: userData built — id: ${userData.id}`);

        // 4. Save to Google Sheets
        console.log(`[AUTH SERVICE] Step 4: calling sheetsService.createUser()...`);
        const result = await sheetsService.createUser(userData);
        console.log(`[AUTH SERVICE] Step 4: createUser result:`, result);

        if (!result || !result.success) {
            console.error(`[AUTH SERVICE] ❌ createUser FAILED — result:`, result);
            throw { status: 500, message: 'Failed to create user account' };
        }
        console.log(`[AUTH SERVICE] Step 4: user saved to Google Sheets ✅`);

        // 5. Generate JWT
        console.log(`[AUTH SERVICE] Step 5: generating JWT...`);
        const token = generateToken(userData);
        console.log(`[AUTH SERVICE] register SUCCESS for: ${email}`);

        return {
            user: {
                id: userData.id,
                name: userData.name,
                email: userData.email,
                role: userData.role,
                department: userData.department,
                createdAt: userData.createdAt,
            },
            token,
        };
    },
};
