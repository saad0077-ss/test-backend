require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(express.json());

// ── REQUEST LOGGER: shows every API call in the terminal ──
app.use((req, res, next) => {
    const start = Date.now();
    const time = new Date().toLocaleTimeString('en-IN', { hour12: false });
    res.on('finish', () => {
        const ms = Date.now() - start;
        const statusColor = res.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m'; // red/green
        const reset = '\x1b[0m';
        console.log(
            `[${time}] ${statusColor}${res.statusCode}${reset} ${req.method.padEnd(6)} ${req.path.padEnd(25)} ${ms}ms`
        );
    });
    next();
});

// ── HEALTH CHECK ROUTE FOR RENDER.COM ──
app.get('/', (req, res) => res.json({ status: 'online', message: '🎮 Nelt Esports Backend Server' }));
app.head('/', (req, res) => res.status(200).end());
app.get('/favicon.ico', (req, res) => res.status(204).end());

const DB_FILE = './db.json';
const JWT_SECRET = process.env.JWT_SECRET || 'test-secret-change-in-real-backend';

// ============================================================
// SET DEV_MODE = true  → OTP printed to console only (no email)
// SET DEV_MODE = false → OTP sent to real Gmail inbox
// ============================================================
const DEV_MODE = false;

// ---------------- EMAIL CONFIGURATION ----------------
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS
    }
});

if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], otps: [] }, null, 2));
}
function readDB() { return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8')); }
function writeDB(data) { fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2)); }

// Generate a 6-digit OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// ---------------- SEND OTP LOGIC ----------------
app.post('/auth/send-otp', async (req, res) => {
    const db = readDB();
    const { email, type } = req.body; // type can be 'register' or 'forgot_password'

    if (!email) return res.status(400).json({ message: 'Email is required' });

    const userExists = db.users.find((u) => u.email === email);

    if (type === 'register' && userExists) {
        return res.status(409).json({ message: 'Email is already registered' });
    }
    if (type === 'forgot_password' && !userExists) {
        return res.status(404).json({ message: 'No account found with this email' });
    }

    const otp = generateOTP();
    const expiresAt = Date.now() + 10 * 60 * 1000; // OTP valid for 10 minutes

    // Save OTP to DB
    // Initialize otps array if it doesn't exist
    if (!db.otps) db.otps = [];
    
    // Remove old OTPs for this email first
    db.otps = db.otps.filter(o => o.email !== email); 
    db.otps.push({ email, otp, type, expiresAt });
    writeDB(db);

    console.log(`\n========================================`);
    console.log(`  📧  OTP FOR: ${email}`);
    console.log(`  🔑  CODE:    ${otp}`);
    console.log(`  🏷️  TYPE:    ${type}`);
    console.log(`========================================\n`);

    // ── DEV MODE: Just log the OTP, skip actual email ──
    if (DEV_MODE) {
        return res.json({ message: 'OTP sent successfully (DEV MODE - check server console)' });
    }
 
    // ── RESPOND TO APP IMMEDIATELY — don't wait for Gmail ──
    res.json({ message: 'OTP sent successfully' });

    // ── SEND EMAIL IN BACKGROUND (non-blocking) ──
    transporter.sendMail({
        from: `"Nelt Esports" <${transporter.options.auth.user}>`,
        to: email,
        subject: '🎮 Your Nelt Esports OTP Code',
        html: `
            <div style="font-family:Arial,sans-serif;max-width:400px;margin:auto;padding:24px;background:#09090B;border-radius:12px;color:white;">
                <h2 style="color:#4090FF;">Nelt Esports</h2>
                <p>Your verification code is:</p>
                <h1 style="font-size:48px;letter-spacing:12px;color:#fff;background:#1e1e1e;padding:16px;border-radius:8px;text-align:center;">${otp}</h1>
                <p style="color:#aaa;font-size:13px;">This code expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
            </div>
        `
    }).then(() => {
        console.log(`[EMAIL SENT] OTP to ${email}`);
    }).catch((err) => {
        console.error(`[EMAIL FAILED] ${err.message}`);
    });
});


// ---------------- VERIFY OTP & REGISTER ----------------
app.post('/auth/register', async (req, res) => {
    const db = readDB();
    const { email, phone, password, otp } = req.body;

    if (!email || !phone || !password || !otp) {
        return res.status(400).json({ message: 'Email, phone, password, and OTP are required' });
    }

    // Verify OTP
    const validOtpRecord = (db.otps || []).find(o => o.email === email && o.otp === otp && o.type === 'register');
    if (!validOtpRecord) return res.status(400).json({ message: 'Invalid OTP' });
    if (Date.now() > validOtpRecord.expiresAt) return res.status(400).json({ message: 'OTP has expired' });

    // Ensure no duplicates
    const exists = db.users.find((u) => u.email === email || u.phone === phone);
    if (exists) return res.status(409).json({ message: 'Email or phone already registered' });

    const now = new Date().toISOString();
    const passwordHash = await bcrypt.hash(password, 10); 

    const newUser = {
        _id: uuidv4(),
        uid: uuidv4(),
        displayName: '',
        userName: `user_${Math.random().toString(36).substring(2, 8)}`,
        email,
        phone,
        password: passwordHash,
        isActive: true,
        createdAt: now,
        updatedAt: now,
    };

    db.users.push(newUser);
    // Remove used OTP
    db.otps = db.otps.filter(o => o.email !== email);
    writeDB(db);

    const token = jwt.sign({ uid: newUser.uid }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...safeUser } = newUser;
    res.status(201).json({ user: safeUser, token });
});


// ---------------- VERIFY OTP & RESET PASSWORD ----------------
app.post('/auth/reset-password', async (req, res) => {
    const db = readDB();
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
        return res.status(400).json({ message: 'Email, OTP, and new password are required' });
    }

    // Verify OTP
    const validOtpRecord = (db.otps || []).find(o => o.email === email && o.otp === otp && o.type === 'forgot_password');
    if (!validOtpRecord) return res.status(400).json({ message: 'Invalid OTP' });
    if (Date.now() > validOtpRecord.expiresAt) return res.status(400).json({ message: 'OTP has expired' });

    // Update User Password
    const userIndex = db.users.findIndex(u => u.email === email);
    if (userIndex === -1) return res.status(404).json({ message: 'User not found' });

    db.users[userIndex].password = await bcrypt.hash(newPassword, 10);
    db.users[userIndex].updatedAt = new Date().toISOString();
    
    // Remove used OTP
    db.otps = db.otps.filter(o => o.email !== email);
    writeDB(db);

    res.json({ message: 'Password reset successfully!' });
});


// ---------- LOGIN (email OR phone + password) ----------
app.post('/auth/login', async (req, res) => {
    const db = readDB();
    const { identifier, password } = req.body; // identifier = email or phone

    const user = db.users.find((u) => u.email === identifier || u.phone === identifier);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid password' });

    const token = jwt.sign({ uid: user.uid }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...safeUser } = user;
    res.json({ user: safeUser, token });
});

// ---------- GOOGLE LOGIN (test stub) ----------
app.post('/auth/google', async (req, res) => {
    const db = readDB();
    const { email, displayName } = req.body;
    if (!email) return res.status(400).json({ message: 'Email required' });

    let user = db.users.find((u) => u.email === email);
    const now = new Date().toISOString();

    if (!user) {
        user = {
            _id: uuidv4(),
            uid: uuidv4(),
            displayName: displayName || email.split('@')[0],
            userName: email.split('@')[0] + Math.floor(Math.random() * 1000),
            email,
            phone: '',
            password: null,
            isActive: true,
            createdAt: now,
            updatedAt: now,
        };
        db.users.push(user);
        writeDB(db);
    }

    const token = jwt.sign({ uid: user.uid }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _, ...safeUser } = user;
    res.json({ user: safeUser, token });
});

// ---------- GET CURRENT USER (protected) ----------
function authMiddleware(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {   
        return res.status(401).json({ message: 'No token provided' });
    }
    const token = header.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.uid = decoded.uid;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

app.get('/auth/me', authMiddleware, (req, res) => {
    const db = readDB();
    const user = db.users.find((u) => u.uid === req.uid);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const { password: _, ...safeUser } = user;
    res.json(safeUser);
});

// ---------- LOGOUT ----------
app.post('/auth/logout', authMiddleware, (req, res) => {
    // In a stateless JWT architecture, the server doesn't invalidate the token unless you implement a blacklist.
    // The client simply deletes the token locally. This endpoint provides a clean success response for the client.
    res.json({ message: 'Logged out successfully. Please remove the token on the client.' });
});

// ---------- PROFILE ENDPOINTS ----------
app.get('/profile', authMiddleware, (req, res) => {
    const db = readDB();
    const user = db.users.find(u => u.uid === req.uid);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    res.json({
        displayName: user.displayName || 'Player',
        username: user.userName || '@player',
        avatar: user.avatar || 'https://ui-avatars.com/api/?name=P&background=2962FF&color=fff',
        bio: user.bio || '',
        banner: user.banner || '0xFFE65C00',
        dob: user.dob || '2000-01-01',
        country: user.country || 'Unknown',
        state: user.state || 'Unknown',
        followersCount: user.followersCount || 0,
        followingCount: user.followingCount || 0,
        matchCount: user.matchCount || 0,
        socialLinks: user.socialLinks || {},
        userGames: user.userGames || [],
        userTeam: user.userTeam || null, 
    });
});

app.put('/profile', authMiddleware, (req, res) => {
    const db = readDB();
    const userIndex = db.users.findIndex(u => u.uid === req.uid);
    if (userIndex === -1) return res.status(404).json({ message: 'User not found' });

    const updates = req.body;
    console.log(`[PUT /profile] Received updates for ${req.uid}:`, JSON.stringify(updates, null, 2));
    
    const allowedFields = ['displayName', 'username', 'bio', 'country', 'state', 'banner', 'avatar', 'socialLinks', 'userGames', 'userTeam'];
    allowedFields.forEach(field => {
        if (updates[field] !== undefined) {
            db.users[userIndex][field === 'username' ? 'userName' : field] = updates[field];
        }
    });

    // Keep legacy 'games' array in sync for backward compatibility
    if (updates.userGames !== undefined) {
        db.users[userIndex].games = updates.userGames.map(g => g.gameName);
    }

    writeDB(db);
    res.json({ message: 'Profile updated successfully' });
});

// ---------- ONBOARDING ENDPOINTS ----------
const handleOnboarding = (req, res) => {
    const db = readDB();
    const userIndex = db.users.findIndex(u => u.uid === req.uid);
    if (userIndex === -1) return res.status(404).json({ message: 'User not found' });

    const { username, displayName, country, state, games } = req.body;
     
    if (username) db.users[userIndex].userName = username;
    if (displayName) db.users[userIndex].displayName = displayName;
    if (country) db.users[userIndex].country = country; 
    if (state) db.users[userIndex].state = state;
    if (games) db.users[userIndex].games = games;
 
    writeDB(db);

    console.log(`[ONBOARDING DATA SAVED] for user ${req.uid}`);
    res.status(200).json({ message: 'Onboarding data saved successfully' });
};

app.post('/onboarding', authMiddleware, handleOnboarding);
app.post('/auth/onboarding', authMiddleware, handleOnboarding);

// ---------- TEAMS ENDPOINTS ----------

// 1. Get all teams (for Suggested Teams)
app.get(['/teams', '/auth/teams'], authMiddleware, (req, res) => {
    const db = readDB();
    const teams = db.teams || [];
    // We could filter out teams the user is already in
    const suggestedTeams = teams.filter(t => !t.members || !t.members.includes(req.uid));
    res.json(suggestedTeams);
});

// 2. Get user's teams (My Teams)
app.get(['/teams/my-teams', '/auth/teams/my-teams'], authMiddleware, (req, res) => {
    const db = readDB();
    if (!db.teams) db.teams = [];
    const myTeams = db.teams.filter(t => t.members && t.members.includes(req.uid));
    res.json(myTeams);
});

// 3. Create a Team
app.post(['/teams', '/auth/teams'], authMiddleware, (req, res) => {
    const db = readDB();
    if (!db.teams) db.teams = [];
    
    const { name, flagEmoji, regionOrIso, games, logoType, socialLinks, ...rest } = req.body;
    
    const newTeam = {
        _id: uuidv4(),
        id: uuidv4(), // Providing both id types for flexibility
        name: name || 'Unnamed Team',
        flagEmoji: flagEmoji || '🏳️',
        regionOrIso: regionOrIso || 'Global',
        games: games || [],
        memberCount: 1,
        logoType: logoType || 'default',
        socialLinks: socialLinks || {},
        creatorUid: req.uid,
        members: [req.uid], // Creator automatically joins
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...rest
    };
    
    db.teams.push(newTeam);
    writeDB(db);
    
    res.status(201).json(newTeam);
});

// 4. Update a Team
app.put(['/teams/:id', '/auth/teams/:id'], authMiddleware, (req, res) => {
    const db = readDB();
    if (!db.teams) db.teams = [];
    
    const teamIndex = db.teams.findIndex(t => t.id === req.params.id || t._id === req.params.id);
    if (teamIndex === -1) return res.status(404).json({ message: 'Team not found' });
    
    const team = db.teams[teamIndex];
    if (team.creatorUid !== req.uid) {
        return res.status(403).json({ message: 'Only the creator can edit this team' });
    }
    
    const updates = req.body;
    db.teams[teamIndex] = { ...team, ...updates, updatedAt: new Date().toISOString() };
    
    writeDB(db);
    res.json({ message: 'Team updated successfully', team: db.teams[teamIndex] });
});

// 5. Join a Team
app.post(['/teams/:id/join', '/auth/teams/:id/join'], authMiddleware, (req, res) => {
    const db = readDB();
    if (!db.teams) db.teams = [];
    
    const teamIndex = db.teams.findIndex(t => t.id === req.params.id || t._id === req.params.id);
    if (teamIndex === -1) return res.status(404).json({ message: 'Team not found' });
    
    const team = db.teams[teamIndex];
    if (!team.members) team.members = [];
    
    if (!team.members.includes(req.uid)) {
        team.members.push(req.uid);
        team.memberCount = team.members.length;
        writeDB(db);
    }
    
    res.json({ message: 'Joined team successfully', team });
});

// 6. Leave a Team
app.post(['/teams/:id/leave', '/auth/teams/:id/leave'], authMiddleware, (req, res) => {
    const db = readDB();
    if (!db.teams) db.teams = [];
    
    const teamIndex = db.teams.findIndex(t => t.id === req.params.id || t._id === req.params.id);
    if (teamIndex === -1) return res.status(404).json({ message: 'Team not found' });
    
    const team = db.teams[teamIndex];
    if (team.members) {
        team.members = team.members.filter(uid => uid !== req.uid);
        team.memberCount = team.members.length;
        writeDB(db);
    }
    
    res.json({ message: 'Left team successfully', team });
});

// Start Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log("==================================");
    console.log("🚀 Nelt Test Server Started");
    console.log(`🌍 Environment : ${process.env.NODE_ENV || "development"}`);
    console.log(`📡 Server      : http://0.0.0.0:${PORT}`);
    
    transporter.verify((error) => {
        if (error) {
            console.log(`❌ [GMAIL SMTP ERROR] ${error.message}`);
            console.log(`💡 Check process.env.GMAIL_USER and process.env.GMAIL_PASS in .env`);
        } else {
            console.log(`✅ [GMAIL SMTP SUCCESS] Ready to send emails via ${process.env.GMAIL_USER}`);
        }
        console.log("==================================");
    });
}); 