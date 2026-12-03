import { Router } from 'express';
import {
  listProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  applyToProject,
  listProjectApplications,
  listMyApplications,
  respondToApplication,
} from '../controllers/project.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  applyProjectSchema,
  createProjectSchema,
  reviewApplicationSchema,
  updateProjectSchema,
} from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', listProjects);
router.post('/', validateBody(createProjectSchema), createProject);
router.get('/applications/my', listMyApplications);
router.patch(
  '/applications/:applicationId/respond',
  validateBody(reviewApplicationSchema),
  respondToApplication
);
router.get('/:id', getProjectById);
router.put('/:id', validateBody(updateProjectSchema), updateProject);
router.delete('/:id', deleteProject);
router.post('/:id/apply', validateBody(applyProjectSchema), applyToProject);
router.get('/:id/applications', listProjectApplications);

export default router;
