import { Router } from 'express';
import {
  listPosts,
  createPost,
  deletePost,
  toggleLikePost,
  listComments,
  addComment,
  deleteComment,
} from '../controllers/feed.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createCommentSchema, createPostSchema } from '../validators/schemas';

const router = Router();

router.use(authenticate);

router.get('/', listPosts);
router.post('/', validateBody(createPostSchema), createPost);
router.delete('/:id', deletePost);
router.post('/:id/like', toggleLikePost);
router.get('/:id/comments', listComments);
router.post('/:id/comments', validateBody(createCommentSchema), addComment);
router.delete('/comments/:commentId', deleteComment);

export default router;
