import { Request, Response } from 'express';
import { Event } from '../models/Event';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const listEvents = asyncHandler(async (req: Request, res: Response) => {
  const { eventType = '', search = '' } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {
    collegeId: req.user!.collegeId,
  };
  if (eventType) filter.eventType = eventType;
  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$or = [{ title: regex }, { description: regex }, { venue: regex }, { department: regex }];
  }

  const events = await Event.find(filter)
    .populate('organizer', 'name role department designation avatar isVerified')
    .sort({ startDate: 1 })
    .limit(50);

  res.json({
    success: true,
    data: { events },
  });
});

export const createEvent = asyncHandler(async (req: Request, res: Response) => {
  const { title, description, eventType, department, venue, startDate, endDate, registrationLink } =
    req.body;

  const event = await Event.create({
    collegeId: req.user!.collegeId,
    organizer: req.user!.id,
    title,
    description,
    eventType,
    department,
    venue,
    startDate: new Date(startDate),
    endDate: endDate ? new Date(endDate) : undefined,
    registrationLink,
  });

  const populated = await event.populate(
    'organizer',
    'name role department designation avatar isVerified'
  );

  res.status(201).json({
    success: true,
    message: 'Event published.',
    data: { event: populated },
  });
});

export const updateEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  if (event.organizer.toString() !== req.user!.id && req.user!.role !== 'admin') {
    throw new AppError('You can only manage events you created.', 403);
  }

  const fields = [
    'title',
    'description',
    'eventType',
    'department',
    'venue',
    'registrationLink',
  ] as const;

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      (event as unknown as Record<string, unknown>)[field] = req.body[field];
    }
  }
  if (req.body.startDate) event.startDate = new Date(req.body.startDate);
  if (req.body.endDate) event.endDate = new Date(req.body.endDate);

  await event.save();
  const populated = await event.populate(
    'organizer',
    'name role department designation avatar isVerified'
  );

  res.json({
    success: true,
    message: 'Event updated.',
    data: { event: populated },
  });
});

export const deleteEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  if (event.organizer.toString() !== req.user!.id && req.user!.role !== 'admin') {
    throw new AppError('You can only delete events you created.', 403);
  }

  await event.deleteOne();

  res.json({
    success: true,
    message: 'Event deleted.',
  });
});

export const toggleRsvpEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await Event.findOne({
    _id: req.params.id,
    collegeId: req.user!.collegeId,
  });
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const userId = req.user!.id;
  const idx = event.attendees.findIndex((id) => id.toString() === userId);
  let attending = false;

  if (idx === -1) {
    event.attendees.push(userId as unknown as (typeof event.attendees)[number]);
    attending = true;
  } else {
    event.attendees.splice(idx, 1);
  }

  await event.save();

  res.json({
    success: true,
    data: { attending, attendeesCount: event.attendees.length },
  });
});
