import { Request, Response } from 'express';
import { User } from '../models/User';
import { Connection } from '../models/Connection';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../config/cloudinary';

export const discoverUsers = asyncHandler(async (req: Request, res: Response) => {
  const { search = '', department = '', role = '', skill = '' } = req.query as Record<string, string>;

  const filter: Record<string, unknown> = {
    collegeId: req.user!.collegeId,
    isActive: true,
    _id: { $ne: req.user!.id },
  };

  if (role && ['student', 'faculty'].includes(role)) {
    filter.role = role;
  }
  if (department) {
    filter.department = { $regex: department, $options: 'i' };
  }
  if (skill) {
    filter.$or = [
      { skills: { $regex: skill, $options: 'i' } },
      { techStack: { $regex: skill, $options: 'i' } },
    ];
  }
  if (search) {
    const regex = { $regex: search, $options: 'i' };
    filter.$and = [
      {
        $or: [
          { name: regex },
          { department: regex },
          { bio: regex },
          { skills: regex },
          { techStack: regex },
        ],
      },
    ];
  }

  const users = await User.find(filter)
    .select('name email role department year designation bio skills techStack links avatar isVerified createdAt')
    .sort({ isVerified: -1, createdAt: -1 })
    .limit(60);

  const connections = await Connection.find({
    collegeId: req.user!.collegeId,
    $or: [{ requester: req.user!.id }, { recipient: req.user!.id }],
  });

  const connMap = new Map<string, { id: string; status: string; direction: 'sent' | 'received' }>();
  for (const c of connections) {
    const isRequester = c.requester.toString() === req.user!.id;
    const otherId = isRequester ? c.recipient.toString() : c.requester.toString();
    connMap.set(otherId, {
      id: c._id.toString(),
      status: c.status,
      direction: isRequester ? 'sent' : 'received',
    });
  }

  const enriched = users.map((u) => ({
    ...u.toObject(),
    connection: connMap.get(u._id.toString()) || null,
  }));

  res.json({
    success: true,
    data: { users: enriched },
  });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findOne({
    _id: req.params.id,
    collegeId: req.user!.collegeId,
    isActive: true,
  }).select('-password');

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const connection = await Connection.findOne({
    $or: [
      { requester: req.user!.id, recipient: user._id },
      { requester: user._id, recipient: req.user!.id },
    ],
  });

  res.json({
    success: true,
    data: {
      user,
      connection: connection
        ? {
            id: connection._id.toString(),
            status: connection.status,
            direction: connection.requester.toString() === req.user!.id ? 'sent' : 'received',
          }
        : null,
    },
  });
});

export const updateMyProfile = asyncHandler(async (req: Request, res: Response) => {
  const { name, department, year, designation, bio, skills, techStack, links, avatarUrl } = req.body;

  const user = await User.findById(req.user!.id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (name !== undefined) user.name = name;
  if (department !== undefined) user.department = department;
  if (year !== undefined) user.year = year;
  if (designation !== undefined) user.designation = designation;
  if (bio !== undefined) user.bio = bio;
  if (skills !== undefined) user.skills = skills;
  if (techStack !== undefined) user.techStack = techStack;
  if (links !== undefined) {
    user.links = {
      github: links.github ?? user.links?.github ?? '',
      linkedin: links.linkedin ?? user.links?.linkedin ?? '',
      portfolio: links.portfolio ?? user.links?.portfolio ?? '',
    };
  }
  if (avatarUrl !== undefined) {
    user.avatar = {
      url: avatarUrl,
      publicId: user.avatar?.publicId || '',
    };
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

export const uploadAvatar = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new AppError('Please select an image file to upload.', 400);
  }

  const user = await User.findById(req.user!.id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const uploaded = await uploadBufferToCloudinary(
    req.file.buffer,
    'avatars',
    req.file.originalname
  );

  if (user.avatar?.publicId) {
    await deleteFromCloudinary(user.avatar.publicId).catch(() => {});
  }

  user.avatar = {
    url: uploaded.url,
    publicId: uploaded.publicId,
  };
  await user.save();

  res.json({
    success: true,
    message: 'Avatar uploaded successfully.',
    data: { user },
  });
});
