import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import models from './models/index.js';

// Route Imports
import authRoutes from './routes/auth.routes.js';
import restaurantRoutes from './routes/restaurant.routes.js';
import subscriptionRoutes from './routes/subscription.routes.js';
import tablesRoutes from './routes/table.routes.js';
import qrTokenRoutes from './routes/qrToken.routes.js';
import sessionRoutes from './routes/session.route.js';
import menuRoutes from './routes/menu.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/order.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import isAdmin from './routes/admin.route.js';
import superAdminRoutes from './routes/superAdmin.routes.js';

const { sequelize } = models;
const PORT = process.env.SERVER_PORT || 8080;
const isProduction = process.env.NODE_ENV === 'production';
const app = express();

// Only log DB URL in non-production environments
if (process.env.NODE_ENV !== 'production') {
    console.log("👉 ENV:", process.env.DATABASE_URL);
}
// ==========================================
// 1. SECURITY MIDDLEWARES (first — before anything else)
// ==========================================
app.use(helmet());
app.use(compression());

// ==========================================
// 2. CORS
// ==========================================
const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(url => url.trim().replace(/\/$/, ''))
    : ['http://localhost:5173'];

// TODO: restrict CORS origin before moving to prod
// app.use(cors({
//     origin: (origin, callback) => {
//         // Allow server-to-server requests (no origin) and whitelisted origins
//         if (!origin || allowedOrigins.includes(origin)) {
//             callback(null, true);
//         } else {
//             console.error(`🚨 CORS Blocked: ${origin}`);
//             callback(new Error('Not allowed by CORS'));
//         }
//     },
//     methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
//     allowedHeaders: ['Content-Type', 'Authorization', 'x-session-id'],
//     credentials: true
// }));

app.use(cors({
    origin: true,
    credentials: true
}));


// ==========================================
// 3. BODY PARSERS
// ==========================================
// 10mb is sufficient for JSON payloads. Multipart image uploads (multer) are
// handled per-route with their own 5MB per-file limit — they bypass these parsers.
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ==========================================
// 4. REQUEST LOGGER (dev only — don't log every request in production)
// ==========================================
if (!isProduction) {
    app.use((req, res, next) => {
        console.log(`➡️  [${req.method}] ${req.url} | Origin: ${req.headers.origin || 'None'}`);
        next();
    });
}

// ==========================================
// 5. HEALTH CHECK
// ==========================================
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString()
    });
});

// ==========================================
// 6. ROUTES
// ==========================================
app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/admin', isAdmin);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/tables', tablesRoutes);
app.use('/api/qr', qrTokenRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/menus', menuRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/order', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/superadmin', superAdminRoutes);

// ==========================================
// 7. 404 HANDLER — must be after all routes
// ==========================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.url} not found`
    });
});

// ==========================================
// 8. GLOBAL ERROR HANDLER — must be last, must have 4 params
// ==========================================
app.use((err, req, res, next) => {
    console.error('🔥 Server Error:', err.message);

    if (err.message === 'Not allowed by CORS') {
        return res.status(403).json({
            success: false,
            message: 'CORS blocked this request'
        });
    }

    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        // Never expose stack traces in production
        stack: isProduction ? undefined : err.stack
    });
});

// ==========================================
// 9. STARTUP
// ==========================================
(async () => {
    try {
        console.log('🔌 Connecting to database...');
        await sequelize.authenticate();
        console.log('✅ Database connected');

        // ── DB Sync Guard ──────────────────────────────────────────
        // sync({ alter: true }) runs 60+ ALTER TABLE queries on every
        // restart. It is NEVER allowed in production.
        // In dev: set DB_SYNC=true only when you change a model.
        // In production: always use migrations (npx sequelize-cli db:migrate).
        if (isProduction && process.env.DB_SYNC === 'true') {
            console.warn('⚠️  DB_SYNC=true is blocked in production. Use migrations instead.');
        }

        const shouldSync = process.env.DB_SYNC === 'true' && !isProduction;
        if (shouldSync) {
            console.log('🔄 Syncing DB schema (dev only)...');
            await sequelize.sync({ alter: true });
            console.log('✅ Database synced');
        }

        // ── Start Server ───────────────────────────────────────────
        const server = app.listen(PORT, '0.0.0.0', () => {
            console.log(`🚀 Server running on PORT: ${PORT} [${process.env.NODE_ENV || 'development'}]`);
        });

        server.on('error', (err) => {
            console.error('❌ Server startup error:', err.message);
            process.exit(1);
        });

        // ── Graceful Shutdown ──────────────────────────────────────
        // Closes DB pool cleanly instead of hard-killing connections
        const shutdown = async (signal) => {
            console.log(`\n${signal} received — shutting down gracefully...`);
            server.close(async () => {
                await sequelize.close();
                console.log('✅ DB pool closed. Goodbye.');
                process.exit(0);
            });
        };

        process.on('SIGTERM', () => shutdown('SIGTERM')); // Docker/cloud stop
        process.on('SIGINT', () => shutdown('SIGINT'));  // Ctrl+C in terminal

    } catch (err) {
        console.error('❌ Startup failed:', err.message);
        process.exit(1);
    }
})();

// ==========================================
// 10. PROCESS-LEVEL SAFETY NETS
// ==========================================
process.on('uncaughtException', (err) => {
    console.error('💥 Uncaught Exception:', err);
    process.exit(1); // Always exit — state is now unpredictable
});

process.on('unhandledRejection', (reason) => {
    console.error('💥 Unhandled Rejection:', reason);
    process.exit(1); // Same — don't silently swallow promise failures
});