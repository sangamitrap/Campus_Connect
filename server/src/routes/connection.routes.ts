import { Router } from 'express';
import {
  listConnections,
  sendConnectionRequest,
  respondToConnectionRequest,
  removeConnection,
} from '../controllers/connection.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { connectionRequestSchema, connectionRespondSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', listConnections);
router.post('/request', validateBody(connectionRequestSchema), sendConnectionRequest);
router.patch('/:id/respond', validateBody(connectionRespondSchema), respondToConnectionRequest);
router.delete('/:id', removeConnection);

export default router;
