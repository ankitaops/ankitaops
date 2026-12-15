const mongoose = require('mongoose');

const connectDB = async () => {
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI || mongoURI.includes('<username>')) {
        console.warn('Warning: MONGO_URI is not configured in .env. Skipping MongoDB connection.');
        return;
    }

    try {
        const conn = await mongoose.connect(mongoURI);
        console.log(`MongoDB Atlas connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB connection error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
