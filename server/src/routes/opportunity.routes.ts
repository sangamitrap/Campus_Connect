import { Router } from 'express';
import {
  listOpportunities,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
  toggleInterestOpportunity,
} from '../controllers/opportunity.controller';
import { authenticate, authorizeRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createOpportunitySchema, updateOpportunitySchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', listOpportunities);
router.post(
  '/',
  authorizeRoles('faculty', 'admin'),
  validateBody(createOpportunitySchema),
  createOpportunity
);
router.put(
  '/:id',
  authorizeRoles('faculty', 'admin'),
  validateBody(updateOpportunitySchema),
  updateOpportunity
);
router.delete('/:id', authorizeRoles('faculty', 'admin'), deleteOpportunity);
router.post('/:id/interest', toggleInterestOpportunity);

export default router;
