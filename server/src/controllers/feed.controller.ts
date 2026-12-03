import { Request, Response } from 'express';
import { Post } from '../models/Post';
import { Comment } from '../models/Comment';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { createNotification } from '../services/notification.service';

export const listPosts = asyncHandler(async (req: Request, res: Response) => {
  const { tag = '', search = '' } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {
    collegeId: req.user!.collegeId,
  };
  if (tag) {
    filter.tags = { $regex: tag, $options: 'i' };
  }
  if (search) {
    filter.content = { $regex: search, $options: 'i' };
  }

  const posts = await Post.find(filter)
    .populate('author', 'name role department year designation avatar isVerified')
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({
    success: true,
    data: { posts },
  });
});

export const createPost = asyncHandler(async (req: Request, res: Response) => {
  const { content, tags, media } = req.body;

  const post = await Post.create({
    collegeId: req.user!.collegeId,
    author: req.user!.id,
    content,
    tags: tags || [],
    media: media || [],
  });

  const populated = await post.populate(
    'author',
    'name role department year designation avatar isVerified'
  );

  res.status(201).json({
    success: true,
    message: 'Post published.',
    data: { post: populated },
  });
});

export const deletePost = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    throw new AppError('Post not found.', 404);
  }

  if (post.author.toString() !== req.user!.id && req.user!.role !== 'admin') {
    throw new AppError('You are not authorized to delete this post.', 403);
  }

  await Comment.deleteMany({ post: post._id });
  await post.deleteOne();

  res.json({
    success: true,
    message: 'Post deleted.',
  });
});

export const toggleLikePost = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findOne({
    _id: req.params.id,
    collegeId: req.user!.collegeId,
  });
  if (!post) {
    throw new AppError('Post not found.', 404);
  }

  const userId = req.user!.id;
  const idx = post.likes.findIndex((id) => id.toString() === userId);
  let liked = false;

  if (idx === -1) {
    post.likes.push(userId as unknown as (typeof post.likes)[number]);
    liked = true;
    await createNotification({
      collegeId: req.user!.collegeId,
      recipientId: post.author,
      senderId: userId,
      type: 'post_like',
      title: 'Post Liked',
      message: `${req.user!.name} liked your post.`,
      link: '/feed',
    });
  } else {
    post.likes.splice(idx, 1);
  }

  await post.save();

  res.json({
    success: true,
    data: {
      liked,
      likesCount: post.likes.length,
      likes: post.likes,
    },
  });
});

export const listComments = asyncHandler(async (req: Request, res: Response) => {
  const comments = await Comment.find({
    post: req.params.id,
    collegeId: req.user!.collegeId,
  })
    .populate('author', 'name role department avatar isVerified')
    .sort({ createdAt: 1 });

  res.json({
    success: true,
    data: { comments },
  });
});

export const addComment = asyncHandler(async (req: Request, res: Response) => {
  const post = await Post.findOne({
    _id: req.params.id,
    collegeId: req.user!.collegeId,
  });
  if (!post) {
    throw new AppError('Post not found.', 404);
  }

  const comment = await Comment.create({
    collegeId: req.user!.collegeId,
    post: post._id,
    author: req.user!.id,
    content: req.body.content,
  });

  post.commentsCount += 1;
  await post.save();

  await createNotification({
    collegeId: req.user!.collegeId,
    recipientId: post.author,
    senderId: req.user!.id,
    type: 'post_comment',
    title: 'New Comment',
    message: `${req.user!.name} commented on your post.`,
    link: '/feed',
  });

  const populated = await comment.populate('author', 'name role department avatar isVerified');

  res.status(201).json({
    success: true,
    message: 'Comment added.',
    data: { comment: populated },
  });
});

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) {
    throw new AppError('Comment not found.', 404);
  }

  if (comment.author.toString() !== req.user!.id && req.user!.role !== 'admin') {
    throw new AppError('You are not authorized to delete this comment.', 403);
  }

  await Post.findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } });
  await comment.deleteOne();

  res.json({
    success: true,
    message: 'Comment deleted.',
  });
});
