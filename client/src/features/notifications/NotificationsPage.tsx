import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { NotificationItem } from '../../types';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const { data } = await api.get('/notifications');
      return data.data as { notifications: NotificationItem[]; unreadCount: number };
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllMutation = useMutation({
    mutationFn: async () => {
      await api.patch('/notifications/read-all');
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#172B45]">Notifications</h1>
          <p className="text-sm text-[#42526E]">
            {unreadCount} unread notification(s)
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => markAllMutation.mutate()}
            isLoading={markAllMutation.isPending}
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        )}
      </div>

      {isLoading ? (
        <p className="text-sm text-[#42526E]">Loading notifications...</p>
      ) : !notifications.length ? (
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="You will receive notifications for connection requests, project applications, and campus activity."
        />
      ) : (
        <Card className="divide-y divide-[#D8F0FA] overflow-hidden">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => {
                if (!n.isRead) markReadMutation.mutate(n._id);
                if (n.link) navigate(n.link);
              }}
              className={`p-4 flex items-start justify-between gap-4 cursor-pointer transition-colors hover:bg-[#D8F0FA]/30 ${
                !n.isRead ? 'bg-[#D8F0FA]/50' : 'bg-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <Avatar name={n.sender?.name || 'System'} src={n.sender?.avatar?.url} size="sm" />
                <div>
                  <p className="text-sm font-semibold text-[#172B45]">{n.title}</p>
                  <p className="text-sm text-[#42526E]">{n.message}</p>
                  <p className="text-xs text-[#42526E] mt-1">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {!n.isRead && (
                <span className="h-2.5 w-2.5 rounded-full bg-[#1B56A5] shrink-0 mt-1.5" />
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};
