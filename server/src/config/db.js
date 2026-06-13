const mongoose = require('mongoose');
const dns = require('dns');

// Override system DNS with Google/Cloudflare — required for MongoDB Atlas SRV record resolution
dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 5000;

const connectDB = async (retries = MAX_RETRIES) => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
            connectTimeoutMS: 10000,
            family: 4, // Force IPv4 to avoid SRV DNS resolution issues
        });
        console.log('MongoDB connected successfully');
    } catch (err) {
        console.error(`MongoDB connection failed: ${err.message}`);

        if (retries > 0) {
            console.log(`Retrying connection in ${RETRY_DELAY_MS / 1000}s... (${retries} attempts left)`);
            setTimeout(() => connectDB(retries - 1), RETRY_DELAY_MS);
        } else {
            console.error('All MongoDB connection attempts exhausted. Exiting.');
            process.exit(1);
        }
    }
};

module.exports = connectDB;