import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Plus,
  Save,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { api, getErrorMessage } from '../../lib/api';
import { User } from '../../types';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const ProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser, setUser } = useAuth();
  const queryClient = useQueryClient();
  const isOwnProfile = !id || id === currentUser?._id;

  const { data: viewedData, isLoading } = useQuery({
    queryKey: ['user', id],
    queryFn: async () => {
      const { data } = await api.get(`/users/${id}`);
      return data.data as { user: User };
    },
    enabled: !isOwnProfile && Boolean(id),
  });

  const profileUser = isOwnProfile ? currentUser : viewedData?.user;

  const [form, setForm] = useState({
    name: '',
    department: '',
    year: '',
    designation: '',
    bio: '',
    skills: [] as string[],
    techStack: [] as string[],
    github: '',
    linkedin: '',
    portfolio: '',
    avatarUrl: '',
  });
  const [skillInput, setSkillInput] = useState('');
  const [techInput, setTechInput] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (profileUser && isOwnProfile) {
      setForm({
        name: profileUser.name || '',
        department: profileUser.department || '',
        year: profileUser.year || '',
        designation: profileUser.designation || '',
        bio: profileUser.bio || '',
        skills: profileUser.skills || [],
        techStack: profileUser.techStack || [],
        github: profileUser.links?.github || '',
        linkedin: profileUser.links?.linkedin || '',
        portfolio: profileUser.links?.portfolio || '',
        avatarUrl: profileUser.avatar?.url || '',
      });
    }
  }, [profileUser, isOwnProfile]);

  const updateMutation = useMutation({
    mutationFn: async () => {
      const { data } = await api.put('/users/profile', {
        name: form.name,
        department: form.department,
        year: form.year,
        designation: form.designation,
        bio: form.bio,
        skills: form.skills,
        techStack: form.techStack,
        links: {
          github: form.github,
          linkedin: form.linkedin,
          portfolio: form.portfolio,
        },
        avatarUrl: form.avatarUrl,
      });
      return data.data.user as User;
    },
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      setFeedback({ type: 'success', text: 'Profile saved successfully.' });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err) => {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    },
  });

  const avatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const fd = new FormData();
      fd.append('avatar', file);
      const { data } = await api.post('/users/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.data.user as User;
    },
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      setForm((f) => ({ ...f, avatarUrl: updatedUser.avatar?.url || '' }));
      setFeedback({ type: 'success', text: 'Profile photo updated.' });
    },
    onError: (err) => {
      setFeedback({ type: 'error', text: getErrorMessage(err) });
    },
  });

  const addTag = (field: 'skills' | 'techStack', value: string, clear: () => void) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (!form[field].includes(trimmed)) {
      setForm((f) => ({ ...f, [field]: [...f[field], trimmed] }));
    }
    clear();
  };

  if (isLoading || !profileUser) {
    return (
      <div className="p-8 text-center text-sm text-[#42526E]">Loading profile...</div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner Card */}
      <Card className="overflow-hidden">
        <div className="h-24 bg-[#1B56A5]" />
        <div className="px-6 pb-6 -mt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-end gap-4">
            <Avatar name={profileUser.name} src={profileUser.avatar?.url} size="xl" />
            <div className="pt-10 sm:pt-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-[#172B45]">{profileUser.name}</h1>
                <Badge variant="yellow" className="capitalize">
                  {profileUser.role}
                </Badge>
                {profileUser.isVerified && (
                  <Badge variant="success">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-sm text-[#42526E] mt-0.5">
                {profileUser.department}
                {profileUser.year ? ` • ${profileUser.year}` : ''}
                {profileUser.designation ? ` • ${profileUser.designation}` : ''}
              </p>
            </div>
          </div>

          {isOwnProfile && (
            <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#1B56A5] text-[#1B56A5] text-xs font-semibold hover:bg-[#D8F0FA]/60 transition-colors self-start sm:self-auto">
              <Upload className="h-4 w-4" />
              <span>{avatarMutation.isPending ? 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) avatarMutation.mutate(file);
                }}
              />
            </label>
          )}
        </div>
      </Card>

      {feedback && (
        <div
          className={`rounded-lg px-4 py-3 text-sm border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {isOwnProfile ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFeedback(null);
            updateMutation.mutate();
          }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <Card className="p-6 lg:col-span-2 space-y-4">
            <h2 className="text-base font-semibold text-[#172B45] border-b border-[#D8F0FA] pb-2">
              Academic & Personal Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#42526E] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#42526E] mb-1">Department</label>
                <input
                  type="text"
                  required
                  value={form.department}
                  onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                  className="w-full px-3 py-2 text-sm"
                />
              </div>
              {profileUser.role === 'student' ? (
                <div>
                  <label className="block text-xs font-semibold text-[#42526E] mb-1">Year</label>
                  <select
                    value={form.year}
                    onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                    className="w-full px-3 py-2 text-sm"
                  >
                    <option value="">Select Year</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-[#42526E] mb-1">Designation</label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))}
                    className="w-full px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#42526E] mb-1">
                  Photo URL (optional)
                </label>
                <input
                  type="url"
                  value={form.avatarUrl}
                  onChange={(e) => setForm((f) => ({ ...f, avatarUrl: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#42526E] mb-1">Bio</label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                placeholder="Share your academic interests, research focus, or project goals..."
                className="w-full px-3 py-2 text-sm"
              />
            </div>

            {/* Skills */}
            <div>
              <label className="block text-xs font-semibold text-[#42526E] mb-1">Skills</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag('skills', skillInput, () => setSkillInput(''));
                    }
                  }}
                  placeholder="Add skill (e.g. UI/UX, Machine Learning)"
                  className="flex-1 px-3 py-1.5 text-sm"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => addTag('skills', skillInput, () => setSkillInput(''))}
                >
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {form.skills.map((s) => (
                  <Badge key={s} variant="lightblue">
                    {s}
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({ ...f, skills: f.skills.filter((item) => item !== s) }))
                      }
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Tech Stack */}
            <div>
              <label className="block text-xs font-semibold text-[#42526E] mb-1">
                Technology Stack
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag('techStack', techInput, () => setTechInput(''));
                    }
                  }}
                  placeholder="Add technology (e.g. React, Node.js, MongoDB)"
                  className="flex-1 px-3 py-1.5 text-sm"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => addTag('techStack', techInput, () => setTechInput(''))}
                >
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {form.techStack.map((t) => (
                  <Badge key={t} variant="neutral">
                    {t}
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          techStack: f.techStack.filter((item) => item !== t),
                        }))
                      }
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" variant="primary" isLoading={updateMutation.isPending}>
                <Save className="h-4 w-4" />
                Save Profile
              </Button>
            </div>
          </Card>

          <Card className="p-6 space-y-4 h-fit">
            <h2 className="text-base font-semibold text-[#172B45] border-b border-[#D8F0FA] pb-2">
              External Links
            </h2>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#42526E] mb-1">
                <Github className="h-3.5 w-3.5" /> GitHub URL
              </label>
              <input
                type="url"
                value={form.github}
                onChange={(e) => setForm((f) => ({ ...f, github: e.target.value }))}
                placeholder="https://github.com/username"
                className="w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#42526E] mb-1">
                <Linkedin className="h-3.5 w-3.5" /> LinkedIn URL
              </label>
              <input
                type="url"
                value={form.linkedin}
                onChange={(e) => setForm((f) => ({ ...f, linkedin: e.target.value }))}
                placeholder="https://linkedin.com/in/username"
                className="w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#42526E] mb-1">
                <Globe className="h-3.5 w-3.5" /> Portfolio URL
              </label>
              <input
                type="url"
                value={form.portfolio}
                onChange={(e) => setForm((f) => ({ ...f, portfolio: e.target.value }))}
                placeholder="https://yourportfolio.dev"
                className="w-full px-3 py-2 text-sm"
              />
            </div>
          </Card>
        </form>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-2 space-y-5">
            <div>
              <h2 className="text-sm font-semibold text-[#172B45] mb-1">About</h2>
              <p className="text-sm text-[#42526E] whitespace-pre-line">
                {profileUser.bio || 'No bio added yet.'}
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#172B45] mb-2">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {profileUser.skills?.length ? (
                  profileUser.skills.map((s) => (
                    <Badge key={s} variant="lightblue">
                      {s}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-[#42526E]">No skills listed.</span>
                )}
              </div>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#172B45] mb-2">Tech Stack</h2>
              <div className="flex flex-wrap gap-2">
                {profileUser.techStack?.length ? (
                  profileUser.techStack.map((t) => (
                    <Badge key={t} variant="neutral">
                      {t}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-[#42526E]">No tech stack listed.</span>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-3 h-fit">
            <h2 className="text-sm font-semibold text-[#172B45] border-b border-[#D8F0FA] pb-2">
              Links & Contact
            </h2>
            {profileUser.links?.github && (
              <a
                href={profileUser.links.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between text-sm text-[#1B56A5] hover:underline"
              >
                <span className="flex items-center gap-2">
                  <Github className="h-4 w-4" /> GitHub
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {profileUser.links?.linkedin && (
              <a
                href={profileUser.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between text-sm text-[#1B56A5] hover:underline"
              >
                <span className="flex items-center gap-2">
                  <Linkedin className="h-4 w-4" /> LinkedIn
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {profileUser.links?.portfolio && (
              <a
                href={profileUser.links.portfolio}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between text-sm text-[#1B56A5] hover:underline"
              >
                <span className="flex items-center gap-2">
                  <Globe className="h-4 w-4" /> Portfolio
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {!profileUser.links?.github &&
              !profileUser.links?.linkedin &&
              !profileUser.links?.portfolio && (
                <p className="text-xs text-[#42526E]">No external links provided.</p>
              )}
          </Card>
        </div>
      )}
    </div>
  );
};
