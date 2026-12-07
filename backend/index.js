const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const os = require('os');
const storageService = require('./services/storageService');


// Load env vars
dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(require('./middlewares/requestTimingMiddleware'));
app.use(require('./middlewares/companyMiddleware'));
// app.use(cors());
app.use(cors({
    // origin: ['http://localhost:5173', 'https://consultancy-crm-omega.vercel.app'], // Removed trailing slash
    // credentials: true
}));


// Static folder for uploads
app.use('/uploads', express.static(storageService.getUploadsDirectory()));

// Route files
const authRoutes = require('./routes/authRoutes');
const candidateRoutes = require('./routes/candidateRoutes');
const trainingRoutes = require('./routes/trainingRoutes');
const mockRoutes = require('./routes/mockRoutes');
const marketingRoutes = require('./routes/marketingRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const submissionRoutes = require('./routes/submissionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const userManagementRoutes = require('./routes/userManagementRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const activityLogRoutes = require('./routes/activityLogRoutes');
const aiRoutes = require('./routes/aiRoutes');
const automationRoutes = require('./routes/automationRoutes');
const hrRoutes = require('./routes/hrRoutes');
const jobRequirementRoutes = require('./routes/jobRequirementRoutes');
const interviewRoutes = require('./routes/interviewRoutes');

// Mount routers
app.get('/api/health', (req, res) => res.json({ ok: true, uptime: Math.round(process.uptime()) }));
app.use('/api/auth', authRoutes);
app.use('/api/candidates', candidateRoutes);
app.use('/api/training', trainingRoutes);
app.use('/api/mocks', mockRoutes);
app.use('/api/marketing', marketingRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/user-management', userManagementRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/activity-logs', activityLogRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/automations', automationRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/requirements', jobRequirementRoutes);
app.use('/api/interviews', interviewRoutes);

app.use(require('./middlewares/errorMiddleware'));

/**
 * Get local IPv4 address
 * @returns {string|null}
 */
const getLocalIP = () => {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return null;
};

const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

const startServer = async () => {
    try {
        await connectDB();

        const server = app.listen(PORT, HOST, () => {
            const localIP = getLocalIP();
            console.log('\n' + '🚀'.repeat(20));
            console.log(`  RECRUITMENT CRM STARTED`);
            console.log('  ' + '-'.repeat(20));
            console.log(`  Local:   http://localhost:${PORT}`);
            if (localIP) {
                console.log(`  Network: http://${localIP}:${PORT}`);
                console.log(`\n  📱 To access from another device:`);
                console.log(`  Open http://${localIP}:${PORT} on your phone/tablet`);
            } else {
                console.log(`  Network: Could not detect local IPv4 address`);
            }
            console.log('🚀'.repeat(20) + '\n');
        });

        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.error(`\n[!] Error: Port ${PORT} is already in use.`);
                console.error(`Please close any existing process running on port ${PORT} or change the PORT in your .env file.\n`);
                process.exit(1);
            } else {
                console.error(`\n[!] Server error:`, err.message);
                process.exit(1);
            }
        });
    } catch (error) {
        console.error(`MongoDB startup failed: ${error.message}`);
        process.exit(1);
    }
};

startServer();

