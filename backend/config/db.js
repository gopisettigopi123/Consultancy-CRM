const mongoose = require('mongoose');

const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is not configured');
    }
    const startedAt = process.hrtime.bigint();
    const conn = await mongoose.connect(process.env.MONGO_URI);
    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    console.log(`MongoDB Connected: ${conn.connection.host} (${elapsedMs.toFixed(2)}ms)`);
    return conn;
};

module.exports = connectDB;
