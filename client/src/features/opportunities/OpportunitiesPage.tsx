import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Briefcase, Calendar, ExternalLink, MapPin, Plus, Trash2 } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { CampusEvent, Opportunity } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';

export const OpportunitiesPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'events' | 'opportunities'>('events');
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [oppModalOpen, setOppModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const canPublish = user?.role === 'faculty' || user?.role === 'admin';

  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    eventType: 'workshop' as CampusEvent['eventType'],
    department: 'All Departments',
    venue: '',
    startDate: '',
    registrationLink: '',
  });

  const [oppForm, setOppForm] = useState({
    title: '',
    description: '',
    opportunityType: 'internship' as Opportunity['opportunityType'],
    organization: '',
    location: 'On-campus / Remote',
    deadline: '',
    applyLink: '',
    eligibility: '',
  });

  const { data: events, isLoading: loadingEvents } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const { data } = await api.get('/events');
      return data.data.events as CampusEvent[];
    },
  });

  const { data: opportunities, isLoading: loadingOpps } = useQuery({
    queryKey: ['opportunities'],
    queryFn: async () => {
      const { data } = await api.get('/opportunities');
      return data.data.opportunities as Opportunity[];
    },
  });

  const createEventMutation = useMutation({
    mutationFn: async () => {
      await api.post('/events', eventForm);
    },
    onSuccess: () => {
      setEventModalOpen(false);
      setErrorMsg('');
      setEventForm({
        title: '',
        description: '',
        eventType: 'workshop',
        department: 'All Departments',
        venue: '',
        startDate: '',
        registrationLink: '',
      });
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: (err) => setErrorMsg(getErrorMessage(err)),
  });

  const createOppMutation = useMutation({
    mutationFn: async () => {
      await api.post('/opportunities', oppForm);
    },
    onSuccess: () => {
      setOppModalOpen(false);
      setErrorMsg('');
      setOppForm({
        title: '',
        description: '',
        opportunityType: 'internship',
        organization: '',
        location: 'On-campus / Remote',
        deadline: '',
        applyLink: '',
        eligibility: '',
      });
      queryClient.invalidateQueries({ queryKey: ['opportunities'] });
    },
    onError: (err) => setErrorMsg(getErrorMessage(err)),
  });

  const rsvpMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.post(`/events/${id}/rsvp`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/events/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });

  const interestMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.post(`/opportunities/${id}/interest`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
  });

  const deleteOppMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/opportunities/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172B45]">Events & Opportunities</h1>
          <p className="text-sm text-[#42526E]">
            Faculty workshops, campus announcements, internships, and research openings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-[#D8F0FA] p-1 rounded-lg">
            <button
              onClick={() => setTab('events')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                tab === 'events' ? 'bg-[#1B56A5] text-white' : 'text-[#172B45]'
              }`}
            >
              Events & Workshops
            </button>
            <button
              onClick={() => setTab('opportunities')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                tab === 'opportunities' ? 'bg-[#1B56A5] text-white' : 'text-[#172B45]'
              }`}
            >
              Opportunities
            </button>
          </div>

          {canPublish && (
            <Button
              variant="accent"
              onClick={() =>
                tab === 'events' ? setEventModalOpen(true) : setOppModalOpen(true)
              }
            >
              <Plus className="h-4 w-4" />
              {tab === 'events' ? 'Publish Event' : 'Post Opportunity'}
            </Button>
          )}
        </div>
      </div>

      {tab === 'events' ? (
        loadingEvents ? (
          <p className="text-sm text-[#42526E]">Loading events...</p>
        ) : !events?.length ? (
          <EmptyState
            icon={Calendar}
            title="No upcoming events"
            description="Faculty announcements, workshops, and seminars will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {events.map((ev) => {
              const isAttending = user ? ev.attendees.includes(user._id) : false;
              const canManage =
                ev.organizer?._id === user?._id || user?.role === 'admin';
              return (
                <Card key={ev._id} className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Badge variant="yellow" className="capitalize">
                        {ev.eventType.replace('_', ' ')}
                      </Badge>
                      {canManage && (
                        <button
                          onClick={() => deleteEventMutation.mutate(ev._id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                          title="Delete event"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-[#172B45]">{ev.title}</h2>
                    <p className="text-sm text-[#42526E]">{ev.description}</p>
                    <div className="text-xs text-[#42526E] space-y-1 pt-1">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#1B56A5]" />
                        {new Date(ev.startDate).toLocaleString()}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#1B56A5]" />
                        {ev.venue} • {ev.department}
                      </p>
                      <p>Organized by: {ev.organizer?.name}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#D8F0FA] flex items-center justify-between">
                    <span className="text-xs text-[#42526E]">
                      {ev.attendees.length} attending
                    </span>
                    <div className="flex gap-2">
                      {ev.registrationLink && (
                        <a
                          href={ev.registrationLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B56A5] hover:underline px-2 py-1"
                        >
                          Register <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <Button
                        size="sm"
                        variant={isAttending ? 'secondary' : 'primary'}
                        onClick={() => rsvpMutation.mutate(ev._id)}
                      >
                        {isAttending ? 'Attending' : 'RSVP'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      ) : loadingOpps ? (
        <p className="text-sm text-[#42526E]">Loading opportunities...</p>
      ) : !opportunities?.length ? (
        <EmptyState
          icon={Briefcase}
          title="No opportunities posted yet"
          description="Internships, research assistantships, and competitions posted by faculty will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {opportunities.map((opp) => {
            const isInterested = user ? opp.interestedUsers.includes(user._id) : false;
            const canManage =
              opp.postedBy?._id === user?._id || user?.role === 'admin';
            return (
              <Card key={opp._id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Badge variant="lightblue" className="capitalize">
                      {opp.opportunityType}
                    </Badge>
                    {canManage && (
                      <button
                        onClick={() => deleteOppMutation.mutate(opp._id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                        title="Delete opportunity"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-[#172B45]">{opp.title}</h2>
                  <p className="text-xs font-semibold text-[#1B56A5]">
                    {opp.organization} • {opp.location}
                  </p>
                  <p className="text-sm text-[#42526E]">{opp.description}</p>
                  {opp.eligibility && (
                    <p className="text-xs text-[#42526E]">
                      <span className="font-semibold">Eligibility:</span> {opp.eligibility}
                    </p>
                  )}
                  {opp.deadline && (
                    <p className="text-xs text-red-700 font-medium">
                      Deadline: {new Date(opp.deadline).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#D8F0FA] flex items-center justify-between">
                  <span className="text-xs text-[#42526E]">
                    Posted by {opp.postedBy?.name}
                  </span>
                  <div className="flex gap-2">
                    {opp.applyLink && (
                      <a
                        href={opp.applyLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B56A5] hover:underline px-2 py-1"
                      >
                        Apply <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <Button
                      size="sm"
                      variant={isInterested ? 'secondary' : 'primary'}
                      onClick={() => interestMutation.mutate(opp._id)}
                    >
                      {isInterested ? 'Saved' : 'Save'} ({opp.interestedUsers.length})
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Event Modal */}
      <Modal
        isOpen={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title="Publish Campus Event"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createEventMutation.mutate();
          }}
          className="space-y-3"
        >
          {errorMsg && (
            <div className="rounded bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {errorMsg}
            </div>
          )}
          <input
            type="text"
            required
            placeholder="Event Title"
            value={eventForm.title}
            onChange={(e) => setEventForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={eventForm.eventType}
              onChange={(e) =>
                setEventForm((f) => ({
                  ...f,
                  eventType: e.target.value as CampusEvent['eventType'],
                }))
              }
              className="px-3 py-2 text-sm"
            >
              <option value="workshop">Workshop</option>
              <option value="seminar">Seminar</option>
              <option value="hackathon">Hackathon</option>
              <option value="announcement">Announcement</option>
              <option value="club_event">Club Event</option>
            </select>
            <input
              type="text"
              required
              placeholder="Venue (e.g. Auditorium)"
              value={eventForm.venue}
              onChange={(e) => setEventForm((f) => ({ ...f, venue: e.target.value }))}
              className="px-3 py-2 text-sm"
            />
          </div>
          <input
            type="datetime-local"
            required
            value={eventForm.startDate}
            onChange={(e) => setEventForm((f) => ({ ...f, startDate: e.target.value }))}
            className="w-full px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            required
            placeholder="Event details..."
            value={eventForm.description}
            onChange={(e) => setEventForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full px-3 py-2 text-sm"
          />
          <input
            type="url"
            placeholder="Registration Link (optional)"
            value={eventForm.registrationLink}
            onChange={(e) => setEventForm((f) => ({ ...f, registrationLink: e.target.value }))}
            className="w-full px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setEventModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createEventMutation.isPending}>
              Publish
            </Button>
          </div>
        </form>
      </Modal>

      {/* Opportunity Modal */}
      <Modal
        isOpen={oppModalOpen}
        onClose={() => setOppModalOpen(false)}
        title="Post New Opportunity"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createOppMutation.mutate();
          }}
          className="space-y-3"
        >
          {errorMsg && (
            <div className="rounded bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {errorMsg}
            </div>
          )}
          <input
            type="text"
            required
            placeholder="Opportunity Title"
            value={oppForm.title}
            onChange={(e) => setOppForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={oppForm.opportunityType}
              onChange={(e) =>
                setOppForm((f) => ({
                  ...f,
                  opportunityType: e.target.value as Opportunity['opportunityType'],
                }))
              }
              className="px-3 py-2 text-sm"
            >
              <option value="internship">Internship</option>
              <option value="research">Research</option>
              <option value="scholarship">Scholarship</option>
              <option value="job">Job</option>
              <option value="competition">Competition</option>
              <option value="announcement">Announcement</option>
            </select>
            <input
              type="text"
              required
              placeholder="Organization / Lab"
              value={oppForm.organization}
              onChange={(e) => setOppForm((f) => ({ ...f, organization: e.target.value }))}
              className="px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Location"
              value={oppForm.location}
              onChange={(e) => setOppForm((f) => ({ ...f, location: e.target.value }))}
              className="px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={oppForm.deadline}
              onChange={(e) => setOppForm((f) => ({ ...f, deadline: e.target.value }))}
              className="px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder="Description..."
            value={oppForm.description}
            onChange={(e) => setOppForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Eligibility (e.g. 3rd Year CSE/IT)"
            value={oppForm.eligibility}
            onChange={(e) => setOppForm((f) => ({ ...f, eligibility: e.target.value }))}
            className="w-full px-3 py-2 text-sm"
          />
          <input
            type="url"
            placeholder="Apply Link (optional)"
            value={oppForm.applyLink}
            onChange={(e) => setOppForm((f) => ({ ...f, applyLink: e.target.value }))}
            className="w-full px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOppModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={createOppMutation.isPending}>
              Post
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
