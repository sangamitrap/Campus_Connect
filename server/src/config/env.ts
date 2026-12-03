import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || "mongodb+srv://sangamitrapraba_db_user:mithi26Mitra@campusconnect.yj7rpyo.mongodb.net/"
,
  jwtSecret: process.env.JWT_SECRET || 'dev_fallback_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  defaultCollegeId: process.env.DEFAULT_COLLEGE_ID || 'sri-eshwar',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
};

export function validateRequiredEnv(): void {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI is not defined in server/.env');
  }
  if (env.nodeEnv === 'production' && env.jwtSecret === 'dev_fallback_secret_change_in_production') {
    throw new Error('JWT_SECRET must be set in production');
  }
}
