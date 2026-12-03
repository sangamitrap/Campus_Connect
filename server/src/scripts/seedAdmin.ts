import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { env, validateRequiredEnv } from '../config/env';
import { User } from '../models/User';

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME || 'Campus Administrator';

  if (!email || !password) {
    console.error(
      'Please set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD environment variables before running seed:admin.'
    );
    process.exit(1);
  }

  try {
    validateRequiredEnv();
    await connectDatabase();

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      existing.role = 'admin';
      existing.isVerified = true;
      existing.isActive = true;
      await existing.save();
      console.log(`Updated existing user ${existing.email} to verified admin.`);
    } else {
      const hashedPassword = await bcrypt.hash(password, 12);
      const admin = await User.create({
        collegeId: env.defaultCollegeId,
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: 'admin',
        department: 'Administration',
        designation: 'System Administrator',
        isVerified: true,
        isActive: true,
      });
      console.log(`Created admin user: ${admin.email}`);
    }
  } finally {
    await disconnectDatabase();
  }
}

seedAdmin().catch((err) => {
  console.error('Failed to seed admin:', err.message);
  process.exit(1);
});
