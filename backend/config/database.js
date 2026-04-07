import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',

    // Logging: off in prod, optional timing in dev via env flag
    logging: isProduction ? false : console.log,
    benchmark: process.env.DB_BENCHMARK === 'true',  // opt-in, never accidental

    dialectOptions: {
        statement_timeout: 10_000,   // kill runaway queries after 10s
        connectTimeout: 10_000,   // TCP connect timeout
        ssl: isProduction
            ? {
                require: true,
                rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false'
            }
            : false
    },

    pool: {
        max: Number(process.env.DB_POOL_MAX) || 15,
        min: Number(process.env.DB_POOL_MIN) || 5,
        acquire: 30_000,   
        idle: 10_000    
    },

    retry: {
        match: [
            /SequelizeConnectionError/,
            /SequelizeConnectionRefusedError/,
            /SequelizeHostNotFoundError/,
            /SequelizeHostNotReachableError/,
            /SequelizeInvalidConnectionError/,
            /SequelizeConnectionTimedOutError/,
            /TimeoutError/
        ],
        max: 3
    },

    define: {
        underscored: true,
        freezeTableName: true,
        timestamps: true
    }
});


export const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log(`[DB] Connected — pool: min=${sequelize.config.pool.min}, max=${sequelize.config.pool.max}`);
    } catch (err) {
        console.error('[DB] Connection failed:', err.message);
        process.exit(1);  // Useless to run without a DB
    }
};

export default sequelize;