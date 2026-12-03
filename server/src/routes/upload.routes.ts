import { Router } from 'express';
import { uploadMedia } from '../controllers/upload.controller';
import { authenticate } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();

router.use(authenticate);
router.post('/', upload.single('file'), uploadMedia);

export default router;
