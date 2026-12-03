import { Router } from 'express';
import {
  getStats,
  listAdminUsers,
  verifyUser,
  toggleUserActive,
  updateUserRole,
  listReports,
  resolveReport,
} from '../controllers/admin.controller';
import { authenticate, authorizeRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { resolveReportSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/stats', getStats);
router.get('/users', listAdminUsers);
router.patch('/users/:id/verify', verifyUser);
router.patch('/users/:id/status', toggleUserActive);
router.patch('/users/:id/role', updateUserRole);
router.get('/reports', listReports);
router.patch('/reports/:id/resolve', validateBody(resolveReportSchema), resolveReport);

export default router;
