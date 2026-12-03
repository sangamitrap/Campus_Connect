import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Flag,
  Heart,
  ImagePlus,
  MessageSquare,
  Send,
  Trash2,
} from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Comment, Post, PostMedia } from '../../types';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';

const PostComments: React.FC<{ postId: string }> = ({ postId }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');

  const { data: comments, isLoading } = useQuery({
    queryKey: ['post-comments', postId],
    queryFn: async () => {
      const { data } = await api.get(`/posts/${postId}/comments`);
      return data.data.comments as Comment[];
    },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/posts/${postId}/comments`, { content: commentText });
    },
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (commentId: string) => {
      await api.delete(`/posts/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  return (
    <div className="mt-4 pt-3 border-t border-[#D8F0FA] space-y-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (commentText.trim()) addMutation.mutate();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 px-3 py-1.5 text-sm"
        />
        <Button type="submit" size="sm" variant="primary" isLoading={addMutation.isPending}>
          Reply
        </Button>
      </form>

      {isLoading ? (
        <p className="text-xs text-[#42526E]">Loading comments...</p>
      ) : (
        <div className="space-y-2">
          {comments?.map((c) => (
            <div key={c._id} className="bg-[#F4F8FB] rounded-lg px-3 py-2 flex justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-[#172B45]">{c.author?.name}</span>
                  <span className="text-[11px] text-[#42526E]">• {c.author?.department}</span>
                </div>
                <p className="text-sm text-[#172B45] mt-0.5">{c.content}</p>
              </div>
              {(c.author?._id === user?._id || user?.role === 'admin') && (
                <button
                  onClick={() => deleteMutation.mutate(c._id)}
                  className="text-xs text-red-600 hover:underline self-start"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const FeedPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [media, setMedia] = useState<PostMedia[]>([]);
  const [uploading, setUploading] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState('');

  const { data: posts, isLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: async () => {
      const { data } = await api.get('/posts');
      return data.data.posts as Post[];
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async () => {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await api.post('/posts', { content, tags, media });
    },
    onSuccess: () => {
      setContent('');
      setTagsInput('');
      setMedia([]);
      setFeedback('');
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: (err) => setFeedback(getErrorMessage(err)),
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      await api.post(`/posts/${postId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      await api.delete(`/posts/${postId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const reportPostMutation = useMutation({
    mutationFn: async (postId: string) => {
      await api.post('/reports', {
        targetType: 'post',
        targetId: postId,
        reason: 'Reported from Campus Feed',
      });
    },
    onSuccess: () => setFeedback('Post reported to administrators.'),
  });

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    setFeedback('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/upload?folder=posts', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMedia((m) => [...m, data.data.file]);
    } catch (err) {
      setFeedback(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172B45]">Campus Feed</h1>
        <p className="text-sm text-[#42526E]">
          Share achievements, project updates, study notes, and campus discussions.
        </p>
      </div>

      {/* Create Post Card */}
      <Card className="p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createPostMutation.mutate();
          }}
          className="space-y-3"
        >
          <div className="flex items-start gap-3">
            <Avatar name={user?.name} src={user?.avatar?.url} />
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`What's happening on campus, ${user?.name?.split(' ')[0]}?`}
              className="flex-1 px-3 py-2 text-sm"
            />
          </div>

          {media.length > 0 && (
            <div className="flex flex-wrap gap-2 pl-12">
              {media.map((m, idx) => (
                <img
                  key={idx}
                  src={m.url}
                  alt="Uploaded preview"
                  className="h-20 w-20 object-cover rounded-lg border border-[#A9E0F7]"
                />
              ))}
            </div>
          )}

          {feedback && (
            <div className="rounded-lg bg-[#D8F0FA] px-3 py-2 text-xs text-[#172B45]">
              {feedback}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#D8F0FA]">
            <div className="flex items-center gap-2 flex-1">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D8F0FA] text-[#1B56A5] text-xs font-semibold hover:bg-[#A9E0F7] transition-colors">
                <ImagePlus className="h-4 w-4" />
                <span>{uploading ? 'Uploading...' : 'Add Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file);
                  }}
                />
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Tags (comma-separated, e.g. AI, Hackathon)"
                className="flex-1 px-3 py-1.5 text-xs"
              />
            </div>
            <Button type="submit" variant="primary" size="sm" isLoading={createPostMutation.isPending}>
              <Send className="h-3.5 w-3.5" />
              Post
            </Button>
          </div>
        </form>
      </Card>

      {/* Posts List */}
      {isLoading ? (
        <p className="text-sm text-[#42526E]">Loading campus feed...</p>
      ) : !posts?.length ? (
        <EmptyState
          icon={MessageSquare}
          title="No posts yet"
          description="Start the conversation by sharing your first post with the campus!"
        />
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const isLiked = user ? post.likes.includes(user._id) : false;
            const isAuthor = user?._id === post.author?._id;
            return (
              <Card key={post._id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={post.author?.name} src={post.author?.avatar?.url} />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/users/${post.author?._id}`}
                          className="font-semibold text-sm text-[#172B45] hover:text-[#1B56A5]"
                        >
                          {post.author?.name}
                        </Link>
                        {post.author?.isVerified && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#1B56A5]" />
                        )}
                        <Badge variant="yellow" className="capitalize text-[10px] px-2 py-0">
                          {post.author?.role}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#42526E]">
                        {post.author?.department} • {new Date(post.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {!isAuthor && (
                      <button
                        onClick={() => reportPostMutation.mutate(post._id)}
                        className="p-1.5 rounded text-[#42526E] hover:bg-[#D8F0FA] hover:text-[#172B45]"
                        title="Report post"
                      >
                        <Flag className="h-4 w-4" />
                      </button>
                    )}
                    {(isAuthor || user?.role === 'admin') && (
                      <button
                        onClick={() => deletePostMutation.mutate(post._id)}
                        className="p-1.5 rounded text-red-600 hover:bg-red-50"
                        title="Delete post"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-sm text-[#172B45] whitespace-pre-line">{post.content}</p>

                {post.media?.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {post.media.map((m, i) => (
                      <img
                        key={i}
                        src={m.url}
                        alt="Post attachment"
                        className="rounded-lg border border-[#D8F0FA] max-h-72 w-full object-cover"
                      />
                    ))}
                  </div>
                )}

                {post.tags?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <Badge key={tag} variant="lightblue">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-[#D8F0FA] flex items-center gap-5">
                  <button
                    onClick={() => likeMutation.mutate(post._id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                      isLiked ? 'text-[#1B56A5]' : 'text-[#42526E] hover:text-[#1B56A5]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isLiked ? 'fill-[#1B56A5]' : ''}`} />
                    <span>{post.likes.length} Likes</span>
                  </button>

                  <button
                    onClick={() =>
                      setExpandedComments((prev) => ({
                        ...prev,
                        [post._id]: !prev[post._id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#42526E] hover:text-[#1B56A5]"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>{post.commentsCount} Comments</span>
                  </button>
                </div>

                {expandedComments[post._id] && <PostComments postId={post._id} />}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
