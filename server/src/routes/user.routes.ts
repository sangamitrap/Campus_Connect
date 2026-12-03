import { Router } from 'express';
import {
  discoverUsers,
  getUserById,
  updateMyProfile,
  uploadAvatar,
} from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { upload } from '../middleware/upload.middleware';
import { updateProfileSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/discover', discoverUsers);
router.put('/profile', validateBody(updateProfileSchema), updateMyProfile);
router.post('/avatar', upload.single('avatar'), uploadAvatar);
router.get('/:id', getUserById);

export default router;
