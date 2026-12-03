import { Router } from 'express';
import {
  listEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleRsvpEvent,
} from '../controllers/event.controller';
import { authenticate, authorizeRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createEventSchema, updateEventSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', listEvents);
router.post('/', authorizeRoles('faculty', 'admin'), validateBody(createEventSchema), createEvent);
router.put('/:id', authorizeRoles('faculty', 'admin'), validateBody(updateEventSchema), updateEvent);
router.delete('/:id', authorizeRoles('faculty', 'admin'), deleteEvent);
router.post('/:id/rsvp', toggleRsvpEvent);

export default router;
