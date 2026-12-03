import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAuth } from './AuthContext';
import { getErrorMessage } from '../../lib/api';
import { Button } from '../../components/ui/Button';

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Artificial Intelligence & Data Science',
  'Electronics & Communication',
  'Electrical & Electronics',
  'Mechanical Engineering',
  'Civil Engineering',
  'Computer Science & Business Systems',
];

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student' as 'student' | 'faculty',
    department: DEPARTMENTS[0],
    year: '2nd Year',
    designation: 'Assistant Professor',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        department: form.department,
        year: form.role === 'student' ? form.year : undefined,
        designation: form.role === 'faculty' ? form.designation : undefined,
      });
      navigate('/profile');
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8FB] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-lg bg-white rounded-xl border border-[#A9E0F7] shadow-sm overflow-hidden">
        <div className="bg-[#1B56A5] px-6 py-5 text-white flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#FFC400] text-[#172B45] flex items-center justify-center">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Join CampusConnect</h1>
            <p className="text-xs text-[#D8F0FA]">Create your Student or Faculty profile</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, role: 'student' }))}
              className={`py-2.5 px-3 rounded-lg border text-sm font-semibold transition-colors ${
                form.role === 'student'
                  ? 'bg-[#D8F0FA] border-[#1B56A5] text-[#1B56A5]'
                  : 'bg-white border-[#C8DCEB] text-[#42526E]'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, role: 'faculty' }))}
              className={`py-2.5 px-3 rounded-lg border text-sm font-semibold transition-colors ${
                form.role === 'faculty'
                  ? 'bg-[#D8F0FA] border-[#1B56A5] text-[#1B56A5]'
                  : 'bg-white border-[#C8DCEB] text-[#42526E]'
              }`}
            >
              Faculty
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172B45] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Aarav Kumar"
              className="w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172B45] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="you@college.edu"
              className="w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172B45] mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Minimum 6 characters"
              className="w-full px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#172B45] mb-1">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                className="w-full px-3 py-2 text-sm"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {form.role === 'student' ? (
              <div>
                <label className="block text-sm font-medium text-[#172B45] mb-1">Year of Study</label>
                <select
                  value={form.year}
                  onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                  className="w-full px-3 py-2 text-sm"
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-[#172B45] mb-1">Designation</label>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))}
                  placeholder="Assistant Professor"
                  className="w-full px-3 py-2 text-sm"
                />
              </div>
            )}
          </div>

          <Button type="submit" variant="accent" className="w-full" isLoading={loading}>
            Create Account
          </Button>

          <div className="pt-1 text-center text-sm text-[#42526E]">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#1B56A5] hover:underline">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
