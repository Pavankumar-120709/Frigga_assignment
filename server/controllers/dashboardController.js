const Project = require('../models/Project');
const Task = require('../models/Task');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');
const { getProjectTaskStatsMap } = require('./projectController');

// @desc    Get dashboard analytics & summary statistics
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  const taskScope = {
    $or: [{ createdBy: userId }, { assignedTo: userId }],
  };

  const [
    totalProjects,
    recentProjectsRaw,
    allUserTasks,
    recentTasks,
  ] = await Promise.all([
    Project.countDocuments({ owner: userId }),
    Project.find({ owner: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Task.find(taskScope).select('status priority dueDate').lean(),
    Task.find(taskScope)
      .populate('project', 'name status')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
  ]);

  const totalTasks = allUserTasks.length;
  const completedTasks = allUserTasks.filter(
    (t) => t.status === 'Completed'
  ).length;
  const inProgressTasks = allUserTasks.filter(
    (t) => t.status === 'In Progress'
  ).length;
  const pendingTasks = allUserTasks.filter(
    (t) => t.status === 'To Do' || t.status === 'In Review'
  ).length;
  const overdueTasks = allUserTasks.filter(
    (t) => t.status !== 'Completed' && t.dueDate && new Date(t.dueDate) < now
  ).length;

  const completionPercentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Task distribution by status (ensure all 4 statuses are represented)
  const statusCounts = TASK_STATUSES.reduce((acc, s) => {
    acc[s] = 0;
    return acc;
  }, {});
  for (const t of allUserTasks) {
    if (statusCounts[t.status] !== undefined) {
      statusCounts[t.status] += 1;
    }
  }
  const statusDistribution = TASK_STATUSES.map((status) => ({
    name: status,
    count: statusCounts[status],
  }));

  // Task distribution by priority (ensure all 4 priorities are represented)
  const priorityCounts = TASK_PRIORITIES.reduce((acc, p) => {
    acc[p] = 0;
    return acc;
  }, {});
  for (const t of allUserTasks) {
    if (priorityCounts[t.priority] !== undefined) {
      priorityCounts[t.priority] += 1;
    }
  }
  const priorityDistribution = TASK_PRIORITIES.map((priority) => ({
    name: priority,
    count: priorityCounts[priority],
  }));

  // Enrich recent projects with calculated progress
  const projectIds = recentProjectsRaw.map((p) => p._id);
  const statsMap = await getProjectTaskStatsMap(projectIds);
  const recentProjects = recentProjectsRaw.map((project) => {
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
      summary: {
        totalProjects,
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        overdueTasks,
        completionPercentage,
      },
      statusDistribution,
      priorityDistribution,
      recentProjects,
      recentTasks,
    },
  });
});

module.exports = { getDashboardStats };
