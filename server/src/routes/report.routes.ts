import { Router } from 'express';
import { createReport } from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createReportSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);
router.post('/', validateBody(createReportSchema), createReport);

export default router;
