import { Request, Response } from 'express';
import { Opportunity } from '../models/Opportunity';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export const listOpportunities = asyncHandler(async (req: Request, res: Response) => {
  const { opportunityType = '', search = '' } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {
    collegeId: req.user!.collegeId,
  };
  if (opportunityType) filter.opportunityType = opportunityType;
  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$or = [{ title: regex }, { description: regex }, { organization: regex }, { tags: regex }];
  }

  const opportunities = await Opportunity.find(filter)
    .populate('postedBy', 'name role department designation avatar isVerified')
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({
    success: true,
    data: { opportunities },
  });
});

export const createOpportunity = asyncHandler(async (req: Request, res: Response) => {
  const {
    title,
    description,
    opportunityType,
    organization,
    location,
    deadline,
    applyLink,
    eligibility,
    tags,
  } = req.body;

  const opportunity = await Opportunity.create({
    collegeId: req.user!.collegeId,
    postedBy: req.user!.id,
    title,
    description,
    opportunityType,
    organization,
    location,
    deadline: deadline ? new Date(deadline) : undefined,
    applyLink,
    eligibility,
    tags: tags || [],
  });

  const populated = await opportunity.populate(
    'postedBy',
    'name role department designation avatar isVerified'
  );

  res.status(201).json({
    success: true,
    message: 'Opportunity published.',
    data: { opportunity: populated },
  });
});

export const updateOpportunity = asyncHandler(async (req: Request, res: Response) => {
  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) {
    throw new AppError('Opportunity not found.', 404);
  }

  if (opportunity.postedBy.toString() !== req.user!.id && req.user!.role !== 'admin') {
    throw new AppError('You can only manage opportunities you posted.', 403);
  }

  const fields = [
    'title',
    'description',
    'opportunityType',
    'organization',
    'location',
    'applyLink',
    'eligibility',
    'tags',
  ] as const;

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      (opportunity as unknown as Record<string, unknown>)[field] = req.body[field];
    }
  }
  if (req.body.deadline) opportunity.deadline = new Date(req.body.deadline);

  await opportunity.save();
  const populated = await opportunity.populate(
    'postedBy',
    'name role department designation avatar isVerified'
  );

  res.json({
    success: true,
    message: 'Opportunity updated.',
    data: { opportunity: populated },
  });
});

export const deleteOpportunity = asyncHandler(async (req: Request, res: Response) => {
  const opportunity = await Opportunity.findById(req.params.id);
  if (!opportunity) {
    throw new AppError('Opportunity not found.', 404);
  }

  if (opportunity.postedBy.toString() !== req.user!.id && req.user!.role !== 'admin') {
    throw new AppError('You can only delete opportunities you posted.', 403);
  }

  await opportunity.deleteOne();

  res.json({
    success: true,
    message: 'Opportunity deleted.',
  });
});

export const toggleInterestOpportunity = asyncHandler(async (req: Request, res: Response) => {
  const opportunity = await Opportunity.findOne({
    _id: req.params.id,
    collegeId: req.user!.collegeId,
  });
  if (!opportunity) {
    throw new AppError('Opportunity not found.', 404);
  }

  const userId = req.user!.id;
  const idx = opportunity.interestedUsers.findIndex((id) => id.toString() === userId);
  let interested = false;

  if (idx === -1) {
    opportunity.interestedUsers.push(userId as unknown as (typeof opportunity.interestedUsers)[number]);
    interested = true;
  } else {
    opportunity.interestedUsers.splice(idx, 1);
  }

  await opportunity.save();

  res.json({
    success: true,
    data: { interested, interestedCount: opportunity.interestedUsers.length },
  });
});
