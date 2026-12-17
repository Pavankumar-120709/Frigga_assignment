const Project = require('../models/Project');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Compute task stats & completion progress for a list of project IDs.
 */
const getProjectTaskStatsMap = async (projectIds) => {
  if (!projectIds.length) return {};

  const stats = await Task.aggregate([
    { $match: { project: { $in: projectIds } } },
    {
      $group: {
        _id: '$project',
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
      },
    },
  ]);

  const map = {};
  for (const row of stats) {
    const progress =
      row.totalTasks > 0
        ? Math.round((row.completedTasks / row.totalTasks) * 100)
        : 0;
    map[row._id.toString()] = {
      totalTasks: row.totalTasks,
      completedTasks: row.completedTasks,
      progress,
    };
  }
  return map;
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = asyncHandler(async (req, res) => {
  const { name, description, status, startDate, deadline } = req.body;

  const project = await Project.create({
    name,
    description: description || '',
    status: status || 'Planning',
    startDate,
    deadline,
    owner: req.user._id,
  });

  const populatedProject = await Project.findById(project._id)
    .populate('owner', 'name email')
    .lean();

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: {
      project: {
        ...populatedProject,
        totalTasks: 0,
        completedTasks: 0,
        progress: 0,
      },
    },
  });
});

// @desc    Get all projects owned by current user
// @route   GET /api/projects
// @access  Private
const getProjects = asyncHandler(async (req, res) => {
  const { search, status, page = 1, limit = 50 } = req.query;

  const query = { owner: req.user._id };

  if (status && status !== 'All') {
    query.status = status;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { description: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [projects, total] = await Promise.all([
    Project.find(query)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Project.countDocuments(query),
  ]);

  const projectIds = projects.map((p) => p._id);
  const statsMap = await getProjectTaskStatsMap(projectIds);

  const enrichedProjects = projects.map((project) => {
    const stat = statsMap[project._id.toString()] || {
      totalTasks: 0,
      completedTasks: 0,
      progress: 0,
    };
    return {
      ...project,
      ...stat,
    };
  });

  res.status(200).json({
    success: true,
    data: {
      projects: enrichedProjects,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

// @desc    Get single project by ID with associated tasks & progress
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('owner', 'name email')
    .lean();

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  if (project.owner._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to access this project',
    });
  }

  const tasks = await Task.find({ project: project._id })
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const progress =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  res.status(200).json({
    success: true,
    data: {
      project: {
        ...project,
        totalTasks,
        completedTasks,
        progress,
      },
      tasks,
    },
  });
});

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this project',
    });
  }

  const { name, description, status, startDate, deadline } = req.body;

  const nextStart = startDate ? new Date(startDate) : project.startDate;
  const nextDeadline = deadline ? new Date(deadline) : project.deadline;

  if (nextDeadline < nextStart) {
    return res.status(400).json({
      success: false,
      message: 'Deadline cannot be earlier than start date',
    });
  }

  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;
  if (status !== undefined) project.status = status;
  if (startDate !== undefined) project.startDate = startDate;
  if (deadline !== undefined) project.deadline = deadline;

  await project.save();

  const updated = await Project.findById(project._id)
    .populate('owner', 'name email')
    .lean();

  const statsMap = await getProjectTaskStatsMap([project._id]);
  const stat = statsMap[project._id.toString()] || {
    totalTasks: 0,
    completedTasks: 0,
    progress: 0,
  };

  res.status(200).json({
    success: true,
    message: 'Project updated successfully',
    data: {
      project: {
        ...updated,
        ...stat,
      },
    },
  });
});

// @desc    Delete a project and its associated tasks
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to delete this project',
    });
  }

  await Promise.all([
    Task.deleteMany({ project: project._id }),
    Project.deleteOne({ _id: project._id }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Project and associated tasks deleted successfully',
  });
});

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectTaskStatsMap,
};
