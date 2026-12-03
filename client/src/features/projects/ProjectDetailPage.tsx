import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Flag,
  Github,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Project, ProjectApplication } from '../../types';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [positionTitle, setPositionTitle] = useState('');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${id}`);
      return data.data as { project: Project; myApplication: ProjectApplication | null };
    },
    enabled: Boolean(id),
  });

  const project = data?.project;
  const myApplication = data?.myApplication;
  const isOwner = project?.owner?._id === currentUser?._id;
  const isMember = project?.teamMembers?.some((m) => m.user?._id === currentUser?._id);

  const { data: applications } = useQuery({
    queryKey: ['project-applications', id],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${id}/applications`);
      return data.data.applications as ProjectApplication[];
    },
    enabled: Boolean(id && isOwner),
  });

  const applyMutation = useMutation({
    mutationFn: async () => {
      const selectedPos = positionTitle || project?.positions?.[0]?.title || 'Contributor';
      await api.post(`/projects/${id}/apply`, {
        positionTitle: selectedPos,
        message,
      });
    },
    onSuccess: () => {
      setMessage('');
      setFeedback({ type: 'success', text: 'Application submitted!' });
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      queryClient.invalidateQueries({ queryKey: ['my-applications'] });
    },
    onError: (err) => setFeedback({ type: 'error', text: getErrorMessage(err) }),
  });

  const respondMutation = useMutation({
    mutationFn: async ({ appId, status }: { appId: string; status: 'accepted' | 'rejected' }) => {
      await api.patch(`/projects/applications/${appId}/respond`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      queryClient.invalidateQueries({ queryKey: ['project-applications', id] });
    },
    onError: (err) => setFeedback({ type: 'error', text: getErrorMessage(err) }),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects');
    },
  });

  const reportMutation = useMutation({
    mutationFn: async () => {
      await api.post('/reports', {
        targetType: 'project',
        targetId: id,
        reason: 'Inappropriate or spam project listing',
      });
    },
    onSuccess: () => {
      setFeedback({ type: 'success', text: 'Project reported to administrators.' });
    },
  });

  if (isLoading || !project) {
    return <div className="p-8 text-sm text-[#42526E]">Loading project details...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B56A5] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to ProjectHub
        </Link>

        <div className="flex gap-2">
          {!isOwner && (
            <Button size="sm" variant="ghost" onClick={() => reportMutation.mutate()}>
              <Flag className="h-3.5 w-3.5" /> Report
            </Button>
          )}
          {(isOwner || currentUser?.role === 'admin') && (
            <Button
              size="sm"
              variant="danger"
              onClick={() => deleteMutation.mutate()}
              isLoading={deleteMutation.isPending}
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-lg px-4 py-2.5 text-sm border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="lightblue">{project.category}</Badge>
              <Badge variant={project.status === 'open' ? 'yellow' : 'neutral'} className="capitalize">
                {project.status.replace('_', ' ')}
              </Badge>
            </div>

            <h1 className="text-2xl font-bold text-[#172B45]">{project.title}</h1>
            <p className="text-sm text-[#42526E] whitespace-pre-line">{project.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <h3 className="text-xs font-semibold text-[#172B45] uppercase tracking-wide mb-2">
                  Required Skills
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.requiredSkills.map((s) => (
                    <Badge key={s} variant="lightblue">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-[#172B45] uppercase tracking-wide mb-2">
                  Tech Stack
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((t) => (
                    <Badge key={t} variant="neutral">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {(project.repoUrl || project.demoUrl) && (
              <div className="flex flex-wrap gap-4 pt-3 border-t border-[#D8F0FA]">
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B56A5] hover:underline"
                  >
                    <Github className="h-4 w-4" /> Repository
                  </a>
                )}
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B56A5] hover:underline"
                  >
                    <ExternalLink className="h-4 w-4" /> Live Demo
                  </a>
                )}
              </div>
            )}
          </Card>

          {/* Applications Management for Owner */}
          {isOwner && (
            <Card className="p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#172B45]">
                Team Applications ({applications?.length || 0})
              </h2>
              {!applications?.length ? (
                <p className="text-sm text-[#42526E]">No applications received yet.</p>
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div
                      key={app._id}
                      className="p-4 rounded-lg border border-[#D8F0FA] bg-[#F4F8FB] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Avatar name={app.applicant.name} src={app.applicant.avatar?.url} size="sm" />
                          <Link
                            to={`/users/${app.applicant._id}`}
                            className="font-semibold text-sm text-[#172B45] hover:text-[#1B56A5]"
                          >
                            {app.applicant.name}
                          </Link>
                          <Badge variant="lightblue">{app.positionTitle}</Badge>
                        </div>
                        <p className="text-xs text-[#42526E]">
                          {app.applicant.department} • {app.applicant.year || app.applicant.role}
                        </p>
                        <p className="text-sm text-[#172B45] mt-1">{app.message}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {app.status === 'pending' ? (
                          <>
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() =>
                                respondMutation.mutate({ appId: app._id, status: 'accepted' })
                              }
                            >
                              <Check className="h-3.5 w-3.5" /> Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                respondMutation.mutate({ appId: app._id, status: 'rejected' })
                              }
                            >
                              <X className="h-3.5 w-3.5" /> Reject
                            </Button>
                          </>
                        ) : (
                          <Badge
                            variant={app.status === 'accepted' ? 'success' : 'danger'}
                            className="capitalize"
                          >
                            {app.status}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right Sidebar: Apply + Team Members */}
        <div className="space-y-6">
          {!isOwner && !isMember && project.status === 'open' && (
            <Card className="p-5 space-y-4">
              <h2 className="text-base font-bold text-[#172B45]">Join This Team</h2>
              {myApplication ? (
                <div className="p-3 rounded-lg bg-[#D8F0FA]/60 border border-[#A9E0F7] space-y-1">
                  <p className="text-xs font-semibold text-[#172B45]">
                    Application Status:{' '}
                    <span className="uppercase text-[#1B56A5]">{myApplication.status}</span>
                  </p>
                  <p className="text-xs text-[#42526E]">
                    Role: {myApplication.positionTitle}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyMutation.mutate();
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="block text-xs font-semibold text-[#42526E] mb-1">
                      Select Position
                    </label>
                    <select
                      value={positionTitle || project.positions[0]?.title || ''}
                      onChange={(e) => setPositionTitle(e.target.value)}
                      className="w-full px-3 py-2 text-sm"
                    >
                      {project.positions.map((pos, idx) => (
                        <option key={idx} value={pos.title}>
                          {pos.title} ({pos.filled}/{pos.slots} filled)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#42526E] mb-1">
                      Why would you like to join?
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Briefly share your relevant skills or experience..."
                      className="w-full px-3 py-2 text-sm"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="accent"
                    className="w-full"
                    isLoading={applyMutation.isPending}
                  >
                    Submit Application
                  </Button>
                </form>
              )}
            </Card>
          )}

          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#1B56A5]" />
              <h2 className="text-base font-bold text-[#172B45]">
                Team Members ({project.teamMembers.length})
              </h2>
            </div>
            <div className="space-y-3">
              {project.teamMembers.map((member, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <Avatar name={member.user?.name} src={member.user?.avatar?.url} size="sm" />
                  <div className="min-w-0">
                    <Link
                      to={`/users/${member.user?._id}`}
                      className="text-sm font-semibold text-[#172B45] hover:text-[#1B56A5] truncate block"
                    >
                      {member.user?.name}
                    </Link>
                    <p className="text-xs text-[#42526E]">{member.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
