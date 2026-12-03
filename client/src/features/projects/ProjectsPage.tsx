import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderGit2, Plus, Search, Trash2, Users } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { Project, ProjectApplication } from '../../types';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';

export const ProjectsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'browse' | 'applications'>('browse');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    requiredSkills: '',
    techStack: '',
    repoUrl: '',
    demoUrl: '',
    positions: [{ title: 'Frontend Developer', slots: 1 }],
  });

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects', search, statusFilter],
    queryFn: async () => {
      const { data } = await api.get('/projects', {
        params: { search, status: statusFilter },
      });
      return data.data.projects as Project[];
    },
  });

  const { data: myApplications } = useQuery({
    queryKey: ['my-applications'],
    queryFn: async () => {
      const { data } = await api.get('/projects/applications/my');
      return data.data.applications as ProjectApplication[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: form.title,
        description: form.description,
        category: form.category,
        requiredSkills: form.requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        techStack: form.techStack
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        positions: form.positions.filter((p) => p.title.trim()),
        repoUrl: form.repoUrl,
        demoUrl: form.demoUrl,
      };
      const { data } = await api.post('/projects', payload);
      return data.data.project as Project;
    },
    onSuccess: () => {
      setIsModalOpen(false);
      setErrorMsg('');
      setForm({
        title: '',
        description: '',
        category: 'Web Development',
        requiredSkills: '',
        techStack: '',
        repoUrl: '',
        demoUrl: '',
        positions: [{ title: 'Frontend Developer', slots: 1 }],
      });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => setErrorMsg(getErrorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172B45]">ProjectHub</h1>
          <p className="text-sm text-[#42526E]">
            Collaborate on academic, hackathon, and research projects across campus.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-[#D8F0FA] p-1 rounded-lg">
            <button
              onClick={() => setTab('browse')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                tab === 'browse' ? 'bg-[#1B56A5] text-white' : 'text-[#172B45]'
              }`}
            >
              All Projects
            </button>
            <button
              onClick={() => setTab('applications')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                tab === 'applications' ? 'bg-[#1B56A5] text-white' : 'text-[#172B45]'
              }`}
            >
              My Applications ({myApplications?.length || 0})
            </button>
          </div>
          <Button variant="accent" onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Publish Project
          </Button>
        </div>
      </div>

      {tab === 'browse' ? (
        <>
          <Card className="p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#42526E] absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects by title, skill, or tech stack..."
                className="w-full pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm sm:w-44"
            >
              <option value="">All Statuses</option>
              <option value="open">Open for Team</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </Card>

          {isLoading ? (
            <p className="text-sm text-[#42526E]">Loading projects...</p>
          ) : !projects?.length ? (
            <EmptyState
              icon={FolderGit2}
              title="No projects found"
              description="Be the first to publish a project and recruit teammates!"
              action={
                <Button variant="primary" onClick={() => setIsModalOpen(true)}>
                  Publish Project
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {projects.map((project) => (
                <Card key={project._id} className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge variant="lightblue" className="mb-1.5">
                          {project.category}
                        </Badge>
                        <Link
                          to={`/projects/${project._id}`}
                          className="block text-lg font-bold text-[#172B45] hover:text-[#1B56A5]"
                        >
                          {project.title}
                        </Link>
                      </div>
                      <Badge
                        variant={project.status === 'open' ? 'yellow' : 'neutral'}
                        className="capitalize shrink-0"
                      >
                        {project.status.replace('_', ' ')}
                      </Badge>
                    </div>

                    <p className="text-sm text-[#42526E] line-clamp-3">{project.description}</p>

                    {project.requiredSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {project.requiredSkills.slice(0, 5).map((skill) => (
                          <Badge key={skill} variant="neutral" className="text-[11px]">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="bg-[#D8F0FA]/50 rounded-lg p-3">
                      <p className="text-xs font-semibold text-[#172B45] mb-1.5">
                        Open Positions ({project.positions.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {project.positions.map((pos, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-white border border-[#A9E0F7] px-2.5 py-1 rounded-md text-[#1B56A5] font-medium"
                          >
                            {pos.title} ({pos.filled}/{pos.slots})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#D8F0FA] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar
                        name={project.owner?.name}
                        src={project.owner?.avatar?.url}
                        size="sm"
                      />
                      <div className="text-xs">
                        <p className="font-semibold text-[#172B45]">{project.owner?.name}</p>
                        <p className="text-[#42526E]">
                          <Users className="inline h-3 w-3 mr-1" />
                          {project.teamMembers.length} member(s)
                        </p>
                      </div>
                    </div>

                    <Link to={`/projects/${project._id}`}>
                      <Button size="sm" variant="primary">
                        View & Apply
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-3">
          {!myApplications?.length ? (
            <EmptyState
              icon={FolderGit2}
              title="No applications yet"
              description="Browse ProjectHub and apply to join a team that matches your skills."
            />
          ) : (
            myApplications.map((app) => (
              <Card
                key={app._id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <Link
                    to={`/projects/${app.project._id}`}
                    className="font-semibold text-[#172B45] hover:text-[#1B56A5]"
                  >
                    {app.project.title}
                  </Link>
                  <p className="text-xs text-[#42526E] mt-0.5">
                    Applied for: <span className="font-medium">{app.positionTitle}</span> • Owner:{' '}
                    {app.project.owner?.name}
                  </p>
                  <p className="text-xs text-[#42526E] mt-1">{app.message}</p>
                </div>
                <Badge
                  variant={
                    app.status === 'accepted'
                      ? 'success'
                      : app.status === 'rejected'
                      ? 'danger'
                      : 'yellow'
                  }
                  className="capitalize self-start sm:self-center"
                >
                  {app.status}
                </Badge>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Publish Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Publish a New Project"
        maxWidth="max-w-2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          {errorMsg && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#42526E] mb-1">
                Project Title
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Smart Campus Attendance AI"
                className="w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#42526E] mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2 text-sm"
              >
                <option value="Web Development">Web Development</option>
                <option value="AI & Machine Learning">AI & Machine Learning</option>
                <option value="Mobile App">Mobile App</option>
                <option value="IoT & Embedded">IoT & Embedded</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Research">Research</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#42526E] mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the problem, goals, and what you're building..."
              className="w-full px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#42526E] mb-1">
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                value={form.requiredSkills}
                onChange={(e) => setForm((f) => ({ ...f, requiredSkills: e.target.value }))}
                placeholder="React, UI/UX, Python"
                className="w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#42526E] mb-1">
                Tech Stack (comma-separated)
              </label>
              <input
                type="text"
                value={form.techStack}
                onChange={(e) => setForm((f) => ({ ...f, techStack: e.target.value }))}
                placeholder="TypeScript, Node.js, MongoDB"
                className="w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#42526E]">Open Team Positions</label>
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    positions: [...f.positions, { title: '', slots: 1 }],
                  }))
                }
                className="text-xs font-semibold text-[#1B56A5] hover:underline"
              >
                + Add Position
              </button>
            </div>
            <div className="space-y-2">
              {form.positions.map((pos, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input
                    type="text"
                    required
                    value={pos.title}
                    onChange={(e) => {
                      const next = [...form.positions];
                      next[idx].title = e.target.value;
                      setForm((f) => ({ ...f, positions: next }));
                    }}
                    placeholder="Role title (e.g. Backend Engineer)"
                    className="flex-1 px-3 py-1.5 text-sm"
                  />
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={pos.slots}
                    onChange={(e) => {
                      const next = [...form.positions];
                      next[idx].slots = Number(e.target.value) || 1;
                      setForm((f) => ({ ...f, positions: next }));
                    }}
                    className="w-20 px-2.5 py-1.5 text-sm"
                  />
                  {form.positions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          positions: f.positions.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#42526E] mb-1">
                GitHub Repo URL (optional)
              </label>
              <input
                type="url"
                value={form.repoUrl}
                onChange={(e) => setForm((f) => ({ ...f, repoUrl: e.target.value }))}
                placeholder="https://github.com/..."
                className="w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#42526E] mb-1">
                Demo URL (optional)
              </label>
              <input
                type="url"
                value={form.demoUrl}
                onChange={(e) => setForm((f) => ({ ...f, demoUrl: e.target.value }))}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createMutation.isPending}>
              Publish Project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
