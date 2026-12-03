import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Lock, Mail } from 'lucide-react';
import { useAuth } from './AuthContext';
import { getErrorMessage } from '../../lib/api';
import { Button } from '../../components/ui/Button';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/feed');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F8FB] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-xl border border-[#A9E0F7] shadow-sm overflow-hidden">
        <div className="bg-[#1B56A5] px-6 py-6 text-white">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-[#FFC400] text-[#172B45] flex items-center justify-center">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">CampusConnect</h1>
              <p className="text-xs text-[#D8F0FA]">Academic Networking & ProjectHub</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-[#172B45]">Sign in to your account</h2>
            <p className="text-sm text-[#42526E]">Connect with peers, faculty, and campus projects.</p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#172B45] mb-1">College Email</label>
            <div className="relative">
              <Mail className="h-4 w-4 text-[#42526E] absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full pl-9 pr-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#172B45] mb-1">Password</label>
            <div className="relative">
              <Lock className="h-4 w-4 text-[#42526E] absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-sm"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
            Sign In
          </Button>

          <div className="pt-2 text-center text-sm text-[#42526E]">
            New to CampusConnect?{' '}
            <Link to="/register" className="font-semibold text-[#1B56A5] hover:underline">
              Create an account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
