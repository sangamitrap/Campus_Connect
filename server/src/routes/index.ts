import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import connectionRoutes from './connection.routes';
import projectRoutes from './project.routes';
import feedRoutes from './feed.routes';
import eventRoutes from './event.routes';
import opportunityRoutes from './opportunity.routes';
import notificationRoutes from './notification.routes';
import reportRoutes from './report.routes';
import adminRoutes from './admin.routes';
import uploadRoutes from './upload.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'CampusConnect API v1 is healthy',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/connections', connectionRoutes);
router.use('/projects', projectRoutes);
router.use('/posts', feedRoutes);
router.use('/events', eventRoutes);
router.use('/opportunities', opportunityRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);
router.use('/admin', adminRoutes);
router.use('/upload', uploadRoutes);

export default router;
