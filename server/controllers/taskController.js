const Task = require('../models/Task');
const Project = require('../models/Project');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const populateTaskQuery = (query) =>
  query
    .populate('project', 'name status')
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');

const canAccessTask = (task, userId) => {
  const uid = userId.toString();
  const isCreator = task.createdBy?._id
    ? task.createdBy._id.toString() === uid
    : task.createdBy?.toString() === uid;
  const isAssignee = task.assignedTo?._id
    ? task.assignedTo._id.toString() === uid
    : task.assignedTo?.toString() === uid;
  return isCreator || isAssignee;
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  const { title, description, project, assignedTo, priority, status, dueDate } =
    req.body;

  const targetProject = await Project.findById(project);
  if (!targetProject) {
    return res.status(404).json({
      success: false,
      message: 'Selected project not found',
    });
  }

  if (targetProject.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to add tasks to this project',
    });
  }

  let assigneeId = assignedTo || null;
  if (assigneeId) {
    const assigneeExists = await User.exists({ _id: assigneeId });
    if (!assigneeExists) {
      return res.status(404).json({
        success: false,
        message: 'Assigned user not found',
      });
    }
  }

  const task = await Task.create({
    title,
    description: description || '',
    project,
    assignedTo: assigneeId,
    priority: priority || 'Medium',
    status: status || 'To Do',
    dueDate,
    createdBy: req.user._id,
  });

  const populatedTask = await populateTaskQuery(Task.findById(task._id)).lean();

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: { task: populatedTask },
  });
});

// @desc    Get all tasks with search, filters, sorting, pagination
// @route   GET /api/tasks
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    priority,
    project,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 100,
  } = req.query;

  const query = {
    $or: [{ createdBy: req.user._id }, { assignedTo: req.user._id }],
  };

  if (status && status !== 'All') {
    query.status = status;
  }

  if (priority && priority !== 'All') {
    query.priority = priority;
  }

  if (project && project !== 'All') {
    query.project = project;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$and = [
      {
        $or: [{ title: regex }, { description: regex }],
      },
    ];
  }

  const allowedSortFields = ['createdAt', 'dueDate', 'priority', 'status'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortOrder = order === 'asc' ? 1 : -1;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 100));
  const skip = (pageNum - 1) * limitNum;

  const [tasks, total] = await Promise.all([
    populateTaskQuery(
      Task.find(query)
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limitNum)
    ).lean(),
    Task.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      tasks,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    },
  });
});

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = asyncHandler(async (req, res) => {
  const task = await populateTaskQuery(Task.findById(req.params.id)).lean();

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  if (!canAccessTask(task, req.user._id)) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to view this task',
    });
  }

  res.status(200).json({
    success: true,
    data: { task },
  });
});

// @desc    Update task details
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  if (!canAccessTask(task, req.user._id)) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this task',
    });
  }

  const { title, description, project, assignedTo, priority, status, dueDate } =
    req.body;

  if (project && project.toString() !== task.project.toString()) {
    const targetProject = await Project.findById(project);
    if (!targetProject) {
      return res.status(404).json({
        success: false,
        message: 'Target project not found',
      });
    }
    if (targetProject.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to move task to this project',
      });
    }
    task.project = project;
  }

  if (assignedTo !== undefined) {
    if (assignedTo === null || assignedTo === '') {
      task.assignedTo = null;
    } else {
      const assigneeExists = await User.exists({ _id: assignedTo });
      if (!assigneeExists) {
        return res.status(404).json({
          success: false,
          message: 'Assigned user not found',
        });
      }
      task.assignedTo = assignedTo;
    }
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (priority !== undefined) task.priority = priority;
  if (status !== undefined) task.status = status;
  if (dueDate !== undefined) task.dueDate = dueDate;

  await task.save();

  const updatedTask = await populateTaskQuery(Task.findById(task._id)).lean();

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    data: { task: updatedTask },
  });
});

// @desc    Update task status (e.g. Kanban drag-and-drop)
// @route   PATCH /api/tasks/:id/status
// @access  Private
const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  if (!canAccessTask(task, req.user._id)) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this task',
    });
  }

  task.status = req.body.status;
  await task.save();

  const updatedTask = await populateTaskQuery(Task.findById(task._id)).lean();

  res.status(200).json({
    success: true,
    message: 'Task status updated',
    data: { task: updatedTask },
  });
});

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  if (task.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to delete this task',
    });
  }

  await Task.deleteOne({ _id: task._id });

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully',
  });
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
