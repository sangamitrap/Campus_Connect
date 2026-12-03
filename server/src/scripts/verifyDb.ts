import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { env, validateRequiredEnv } from '../config/env';
import { User } from '../models/User';

async function verifyDb() {
  try {
    validateRequiredEnv();
    await connectDatabase();

    const testEmail = `db_verify_${Date.now()}@campusconnect.test`;
    const hashedPassword = await bcrypt.hash('VerifyTest#123', 10);

    // 1. Create
    const created = await User.create({
      collegeId: env.defaultCollegeId,
      name: 'DB Verification User',
      email: testEmail,
      password: hashedPassword,
      role: 'student',
      department: 'Computer Science',
      year: '3rd Year',
      skills: ['TypeScript', 'MongoDB'],
    });
    console.log('1. Created record:', created._id.toString());

    // 2. Retrieve
    const found = await User.findById(created._id);
    if (!found || found.email !== testEmail) {
      throw new Error('Failed to retrieve created user record');
    }
    console.log('2. Retrieved record:', found.email);

    // 3. Update
    found.bio = 'Verified database persistence';
    await found.save();
    const updated = await User.findById(created._id);
    if (!updated || updated.bio !== 'Verified database persistence') {
      throw new Error('Failed to update user record');
    }
    console.log('3. Updated record bio:', updated.bio);

    // 4. Cleanup
    await User.findByIdAndDelete(created._id);
    console.log('4. Cleaned up verification record.');

    console.log('MongoDB Atlas CRUD verification passed!');
  } finally {
    await disconnectDatabase();
  }
}

verifyDb().catch((err) => {
  console.error('MongoDB verification failed:', err.message);
  process.exit(1);
});
