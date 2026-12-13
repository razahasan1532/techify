import mongoose from 'mongoose';
import dns from 'dns';

// Fix for Node.js querySrv ECONNREFUSED on Windows with MongoDB Atlas
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // fallback if custom DNS not permitted
}

export const connectDB = async (): Promise<void> => {
  try {
    const connUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/techify';
    const conn = await mongoose.connect(connUri, {
      dbName: 'techify'
    });
    console.log(`[MongoDB] Connected successfully to: ${conn.connection.host} / techify`);
  } catch (error) {
    console.error('[MongoDB] Connection error:', error);
  }
};
