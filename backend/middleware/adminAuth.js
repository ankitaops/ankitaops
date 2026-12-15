const crypto = require('crypto');

const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'admin123';
const TOKEN_SECRET = process.env.ADMIN_SECRET || 'tealeaf-admin-secret-key';

function generateAdminToken(username) {
    const payload = `${username}:${Date.now()}`;
    const signature = crypto
        .createHmac('sha256', TOKEN_SECRET)
        .update(payload)
        .digest('hex');
    return Buffer.from(`${payload}:${signature}`).toString('base64');
}

function verifyAdminToken(token) {
    try {
        const decoded = Buffer.from(token, 'base64').toString('utf8');
        const parts = decoded.split(':');
        if (parts.length !== 3) return false;

        const [username, timestamp, signature] = parts;
        const expected = crypto
            .createHmac('sha256', TOKEN_SECRET)
            .update(`${username}:${timestamp}`)
            .digest('hex');

        return username === ADMIN_USER && signature === expected;
    } catch {
        return false;
    }
}

function requireAdmin(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

    if (!token || !verifyAdminToken(token)) {
        return res.status(401).json({ message: 'Unauthorized: Admin login required' });
    }

    next();
}

module.exports = {
    ADMIN_USER,
    ADMIN_PASS,
    generateAdminToken,
    requireAdmin
};
