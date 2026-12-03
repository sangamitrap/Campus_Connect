import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext';
import { api } from '../../lib/api';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

export const AppLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const { data } = await api.get('/notifications');
      return data.data as { unreadCount: number };
    },
    enabled: Boolean(user),
    refetchInterval: 30000,
  });

  const unreadCount = notifData?.unreadCount || 0;

  const navItems = [
    { to: '/feed', label: 'Campus Feed', icon: Home },
    { to: '/discover', label: 'Discover & Network', icon: Users },
    { to: '/projects', label: 'ProjectHub', icon: FolderGit2 },
    { to: '/opportunities', label: 'Events & Opportunities', icon: Briefcase },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/profile', label: 'My Profile', icon: UserIcon },
  ];

  if (user?.role === 'admin') {
    navItems.push({ to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck });
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F4F8FB] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden bg-[#1B56A5] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[#FFC400] text-[#172B45] flex items-center justify-center">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-bold text-lg">CampusConnect</span>
        </div>
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="p-2 rounded-lg hover:bg-[#144382]"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 bg-[#1B56A5] text-white shrink-0 lg:sticky lg:top-0 lg:h-screen flex flex-col justify-between z-30`}
      >
        <div className="p-4 flex flex-col h-full justify-between">
          <div>
            <div className="hidden lg:flex items-center gap-3 px-2 py-3 mb-4 border-b border-white/15">
              <div className="h-9 w-9 rounded-lg bg-[#FFC400] text-[#172B45] flex items-center justify-center shrink-0">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-bold text-base leading-tight">CampusConnect</h1>
                <p className="text-[11px] text-[#A9E0F7]">Academic Network</p>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[#FFC400] text-[#172B45] font-semibold'
                          : 'text-white/90 hover:bg-[#144382] hover:text-white'
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-white text-[#1B56A5] font-bold">
                        {item.badge}
                      </span>
                    ) : null}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {user && (
            <div className="mt-6 pt-4 border-t border-white/15 space-y-3">
              <div className="flex items-center gap-3 px-2">
                <Avatar name={user.name} src={user.avatar?.url} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{user.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Badge variant="yellow" className="capitalize text-[10px] px-2 py-0">
                      {user.role}
                    </Badge>
                    {user.isVerified && (
                      <span className="text-[10px] text-[#A9E0F7] font-medium">Verified</span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-white/90 hover:bg-[#144382] transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
