import { Request, Response } from 'express';
import { Project } from '../models/Project';
import { ProjectApplication } from '../models/ProjectApplication';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { createNotification } from '../services/notification.service';

export const listProjects = asyncHandler(async (req: Request, res: Response) => {
  const { search = '', skill = '', status = '', category = '' } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {
    collegeId: req.user!.collegeId,
  };

  if (status) filter.status = status;
  if (category) filter.category = { $regex: category, $options: 'i' };
  if (skill) {
    filter.$or = [
      { requiredSkills: { $regex: skill, $options: 'i' } },
      { techStack: { $regex: skill, $options: 'i' } },
    ];
  }
  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$and = [
      {
        $or: [
          { title: regex },
          { description: regex },
          { requiredSkills: regex },
          { techStack: regex },
        ],
      },
    ];
  }

  const projects = await Project.find(filter)
    .populate('owner', 'name role department year avatar isVerified')
    .populate('teamMembers.user', 'name role department avatar')
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({
    success: true,
    data: { projects },
  });
});

export const getProjectById = asyncHandler(async (req: Request, res: Response) => {
  const project = await Project.findOne({
    _id: req.params.id,
    collegeId: req.user!.collegeId,
  })
    .populate('owner', 'name email role department year avatar isVerified links')
    .populate('teamMembers.user', 'name role department year avatar');

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  const myApplication = await ProjectApplication.findOne({
    project: project._id,
    applicant: req.user!.id,
  });

  res.json({
    success: true,
    data: { project, myApplication },
  });
});

export const createProject = asyncHandler(async (req: Request, res: Response) => {
  const { title, description, category, status, requiredSkills, techStack, positions, repoUrl, demoUrl } =
    req.body;

  const project = await Project.create({
    collegeId: req.user!.collegeId,
    owner: req.user!.id,
    title,
    description,
    category,
    status,
    requiredSkills,
    techStack,
    positions: positions.map((p: { title: string; slots: number; description?: string }) => ({
      ...p,
      filled: 0,
    })),
    teamMembers: [
      {
        user: req.user!.id,
        role: 'Project Lead',
        joinedAt: new Date(),
      },
    ],
    repoUrl,
    demoUrl,
  });

  const populated = await project.populate('owner', 'name role department year avatar isVerified');

  res.status(201).json({
    success: true,
    message: 'Project published successfully.',
    data: { project: populated },
  });
});

export const updateProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (project.owner.toString() !== req.user!.id && req.user!.role !== 'admin') {
    throw new AppError('Only the project owner can update this project.', 403);
  }

  const updatableFields = [
    'title',
    'description',
    'category',
    'status',
    'requiredSkills',
    'techStack',
    'positions',
    'repoUrl',
    'demoUrl',
  ] as const;

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      (project as unknown as Record<string, unknown>)[field] = req.body[field];
    }
  }

  await project.save();
  const populated = await project.populate('owner', 'name role department year avatar isVerified');

  res.json({
    success: true,
    message: 'Project updated.',
    data: { project: populated },
  });
});

export const deleteProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (project.owner.toString() !== req.user!.id && req.user!.role !== 'admin') {
    throw new AppError('Only the project owner or an admin can delete this project.', 403);
  }

  await ProjectApplication.deleteMany({ project: project._id });
  await project.deleteOne();

  res.json({
    success: true,
    message: 'Project deleted.',
  });
});

export const applyToProject = asyncHandler(async (req: Request, res: Response) => {
  const { positionTitle, message } = req.body;
  const project = await Project.findOne({
    _id: req.params.id,
    collegeId: req.user!.collegeId,
  });

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (project.owner.toString() === req.user!.id) {
    throw new AppError('You cannot apply to your own project.', 400);
  }

  if (project.status === 'completed' || project.status === 'archived') {
    throw new AppError('This project is no longer accepting applications.', 400);
  }

  const alreadyMember = project.teamMembers.some(
    (m) => m.user.toString() === req.user!.id
  );
  if (alreadyMember) {
    throw new AppError('You are already a member of this project team.', 409);
  }

  const existingApp = await ProjectApplication.findOne({
    project: project._id,
    applicant: req.user!.id,
  });

  if (existingApp) {
    throw new AppError(`You have already applied to this project (status: ${existingApp.status}).`, 409);
  }

  const application = await ProjectApplication.create({
    collegeId: req.user!.collegeId,
    project: project._id,
    applicant: req.user!.id,
    positionTitle,
    message,
    status: 'pending',
  });

  await createNotification({
    collegeId: req.user!.collegeId,
    recipientId: project.owner,
    senderId: req.user!.id,
    type: 'project_application',
    title: 'New Project Application',
    message: `${req.user!.name} applied for "${positionTitle}" in ${project.title}.`,
    link: `/projects/${project._id}`,
  });

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully.',
    data: { application },
  });
});

export const listProjectApplications = asyncHandler(async (req: Request, res: Response) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (project.owner.toString() !== req.user!.id && req.user!.role !== 'admin') {
    throw new AppError('Only the project owner can view applications.', 403);
  }

  const applications = await ProjectApplication.find({ project: project._id })
    .populate('applicant', 'name email role department year skills techStack links avatar isVerified')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: { applications },
  });
});

export const listMyApplications = asyncHandler(async (req: Request, res: Response) => {
  const applications = await ProjectApplication.find({
    applicant: req.user!.id,
    collegeId: req.user!.collegeId,
  })
    .populate({
      path: 'project',
      select: 'title category status owner positions',
      populate: { path: 'owner', select: 'name department avatar' },
    })
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: { applications },
  });
});

export const respondToApplication = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.body as { status: 'accepted' | 'rejected' };

  const application = await ProjectApplication.findById(req.params.applicationId);
  if (!application) {
    throw new AppError('Application not found.', 404);
  }

  const project = await Project.findById(application.project);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (project.owner.toString() !== req.user!.id) {
    throw new AppError('Only the project owner can review applications.', 403);
  }

  if (application.status !== 'pending') {
    throw new AppError('This application has already been reviewed.', 400);
  }

  application.status = status;
  application.reviewedBy = req.user!.id as unknown as typeof application.reviewedBy;
  application.reviewedAt = new Date();
  await application.save();

  if (status === 'accepted') {
    const alreadyMember = project.teamMembers.some(
      (m) => m.user.toString() === application.applicant.toString()
    );
    if (!alreadyMember) {
      project.teamMembers.push({
        user: application.applicant,
        role: application.positionTitle,
        joinedAt: new Date(),
      });
    }

    const pos = project.positions.find(
      (p) => p.title.toLowerCase() === application.positionTitle.toLowerCase()
    );
    if (pos && pos.filled < pos.slots) {
      pos.filled += 1;
    }

    await project.save();
  }

  await createNotification({
    collegeId: req.user!.collegeId,
    recipientId: application.applicant,
    senderId: req.user!.id,
    type: 'application_status',
    title: status === 'accepted' ? 'Application Accepted!' : 'Application Update',
    message:
      status === 'accepted'
        ? `You have been accepted as ${application.positionTitle} on "${project.title}".`
        : `Your application for "${project.title}" was not selected.`,
    link: `/projects/${project._id}`,
  });

  res.json({
    success: true,
    message: `Application ${status}.`,
    data: { application },
  });
});
