import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Check,
  CheckCircle2,
  Clock,
  Search,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Connection, User } from '../../types';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';

export const DiscoverPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'discover' | 'requests' | 'connections'>('discover');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: usersData, isLoading: loadingUsers } = useQuery({
    queryKey: ['discover-users', search, roleFilter],
    queryFn: async () => {
      const { data } = await api.get('/users/discover', {
        params: { search, role: roleFilter },
      });
      return data.data.users as User[];
    },
  });

  const { data: connectionsData, isLoading: loadingConnections } = useQuery({
    queryKey: ['connections'],
    queryFn: async () => {
      const { data } = await api.get('/connections');
      return data.data.connections as Connection[];
    },
  });

  const sendRequestMutation = useMutation({
    mutationFn: async (recipientId: string) => {
      await api.post('/connections/request', { recipientId });
    },
    onSuccess: () => {
      setErrorMsg('');
      queryClient.invalidateQueries({ queryKey: ['discover-users'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
    onError: (err) => setErrorMsg(getErrorMessage(err)),
  });

  const respondMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: 'accepted' | 'rejected' }) => {
      await api.patch(`/connections/${id}/respond`, { action });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discover-users'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
    onError: (err) => setErrorMsg(getErrorMessage(err)),
  });

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/connections/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discover-users'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
    onError: (err) => setErrorMsg(getErrorMessage(err)),
  });

  const incomingRequests =
    connectionsData?.filter(
      (c) => c.status === 'pending' && c.recipient._id === currentUser?._id
    ) || [];

  const acceptedConnections =
    connectionsData?.filter((c) => c.status === 'accepted') || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172B45]">Discover & Network</h1>
          <p className="text-sm text-[#42526E]">
            Find students and faculty across departments by skills and interests.
          </p>
        </div>
        <div className="flex gap-2 bg-[#D8F0FA] p-1 rounded-lg">
          <button
            onClick={() => setTab('discover')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              tab === 'discover' ? 'bg-[#1B56A5] text-white' : 'text-[#172B45]'
            }`}
          >
            Discover
          </button>
          <button
            onClick={() => setTab('requests')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              tab === 'requests' ? 'bg-[#1B56A5] text-white' : 'text-[#172B45]'
            }`}
          >
            Requests ({incomingRequests.length})
          </button>
          <button
            onClick={() => setTab('connections')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              tab === 'connections' ? 'bg-[#1B56A5] text-white' : 'text-[#172B45]'
            }`}
          >
            Connections ({acceptedConnections.length})
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {tab === 'discover' && (
        <>
          <Card className="p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#42526E] absolute left-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, department, skill, or tech stack..."
                className="w-full pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 text-sm sm:w-44"
            >
              <option value="">All Roles</option>
              <option value="student">Students</option>
              <option value="faculty">Faculty</option>
            </select>
          </Card>

          {loadingUsers ? (
            <p className="text-sm text-[#42526E]">Loading campus directory...</p>
          ) : !usersData?.length ? (
            <EmptyState
              icon={Users}
              title="No matching profiles found"
              description="Try adjusting your search keywords or role filter."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {usersData.map((person) => (
                <Card key={person._id} className="p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start gap-3">
                      <Avatar name={person.name} src={person.avatar?.url} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <Link
                            to={`/users/${person._id}`}
                            className="font-semibold text-sm text-[#172B45] hover:text-[#1B56A5] truncate"
                          >
                            {person.name}
                          </Link>
                          {person.isVerified && (
                            <CheckCircle2 className="h-4 w-4 text-[#1B56A5] shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-[#42526E] truncate">{person.department}</p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <Badge variant="yellow" className="capitalize text-[10px] px-2 py-0">
                            {person.role}
                          </Badge>
                          {person.year && (
                            <span className="text-[11px] text-[#42526E]">{person.year}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {person.bio && (
                      <p className="text-xs text-[#42526E] mt-3 line-clamp-2">{person.bio}</p>
                    )}

                    {person.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {person.skills.slice(0, 4).map((skill) => (
                          <Badge key={skill} variant="lightblue" className="text-[11px]">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[#D8F0FA] flex items-center justify-between gap-2">
                    <Link
                      to={`/users/${person._id}`}
                      className="text-xs font-semibold text-[#1B56A5] hover:underline"
                    >
                      View Profile
                    </Link>

                    {!person.connection && (
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => sendRequestMutation.mutate(person._id)}
                        isLoading={sendRequestMutation.isPending}
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        Connect
                      </Button>
                    )}

                    {person.connection?.status === 'pending' &&
                      person.connection.direction === 'sent' && (
                        <Badge variant="neutral">
                          <Clock className="h-3 w-3" /> Pending
                        </Badge>
                      )}

                    {person.connection?.status === 'pending' &&
                      person.connection.direction === 'received' && (
                        <Button
                          size="sm"
                          variant="accent"
                          onClick={() =>
                            respondMutation.mutate({
                              id: person.connection!.id,
                              action: 'accepted',
                            })
                          }
                        >
                          <Check className="h-3.5 w-3.5" /> Accept
                        </Button>
                      )}

                    {person.connection?.status === 'accepted' && (
                      <Badge variant="success">
                        <UserCheck className="h-3 w-3" /> Connected
                      </Badge>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'requests' && (
        <div className="space-y-3">
          {loadingConnections ? (
            <p className="text-sm text-[#42526E]">Loading requests...</p>
          ) : !incomingRequests.length ? (
            <EmptyState
              icon={UserPlus}
              title="No pending requests"
              description="Incoming connection requests from students and faculty will appear here."
            />
          ) : (
            incomingRequests.map((reqItem) => (
              <Card
                key={reqItem._id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={reqItem.requester.name} src={reqItem.requester.avatar?.url} />
                  <div>
                    <Link
                      to={`/users/${reqItem.requester._id}`}
                      className="font-semibold text-sm text-[#172B45] hover:text-[#1B56A5]"
                    >
                      {reqItem.requester.name}
                    </Link>
                    <p className="text-xs text-[#42526E]">
                      {reqItem.requester.department} • {reqItem.requester.role}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => respondMutation.mutate({ id: reqItem._id, action: 'accepted' })}
                  >
                    <Check className="h-3.5 w-3.5" /> Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => respondMutation.mutate({ id: reqItem._id, action: 'rejected' })}
                  >
                    <X className="h-3.5 w-3.5" /> Decline
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'connections' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {!acceptedConnections.length ? (
            <div className="md:col-span-2">
              <EmptyState
                icon={Users}
                title="No connections yet"
                description="Start connecting with peers and faculty in the Discover tab."
              />
            </div>
          ) : (
            acceptedConnections.map((conn) => {
              const other =
                conn.requester._id === currentUser?._id ? conn.recipient : conn.requester;
              return (
                <Card key={conn._id} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={other.name} src={other.avatar?.url} />
                    <div className="min-w-0">
                      <Link
                        to={`/users/${other._id}`}
                        className="font-semibold text-sm text-[#172B45] hover:text-[#1B56A5] truncate block"
                      >
                        {other.name}
                      </Link>
                      <p className="text-xs text-[#42526E] truncate">
                        {other.department} • {other.role}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeMutation.mutate(conn._id)}
                  >
                    Remove
                  </Button>
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
