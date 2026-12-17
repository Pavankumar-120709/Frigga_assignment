const request = require('supertest');
const app = require('../app');
const { setupTestDB } = require('./setup');

setupTestDB();

describe('Dashboard API (/api/dashboard/stats)', () => {
  it('computes accurate statistics from MongoDB records', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Dash User',
      email: 'dash@devtrack.io',
      password: 'password123',
    });

    const projRes = await agent.post('/api/projects').send({
      name: 'Analytics Project',
      status: 'Active',
      startDate: '2025-01-01',
      deadline: '2027-01-01',
    });
    const projectId = projRes.body.data.project._id;

    // 1 Completed, 1 In Progress, 1 Overdue To Do, 1 Future In Review
    await agent.post('/api/tasks').send({
      title: 'Completed Task',
      project: projectId,
      status: 'Completed',
      priority: 'High',
      dueDate: '2025-01-10',
    });
    await agent.post('/api/tasks').send({
      title: 'In Progress Task',
      project: projectId,
      status: 'In Progress',
      priority: 'Critical',
      dueDate: '2027-02-10',
    });
    await agent.post('/api/tasks').send({
      title: 'Overdue Task',
      project: projectId,
      status: 'To Do',
      priority: 'Medium',
      dueDate: '2020-01-01',
    });
    await agent.post('/api/tasks').send({
      title: 'Review Task',
      project: projectId,
      status: 'In Review',
      priority: 'Low',
      dueDate: '2027-05-01',
    });

    const res = await agent.get('/api/dashboard/stats');
    expect(res.statusCode).toBe(200);

    const { summary, statusDistribution, priorityDistribution } = res.body.data;
    expect(summary.totalProjects).toBe(1);
    expect(summary.totalTasks).toBe(4);
    expect(summary.completedTasks).toBe(1);
    expect(summary.inProgressTasks).toBe(1);
    expect(summary.pendingTasks).toBe(2); // To Do + In Review
    expect(summary.overdueTasks).toBe(1);
    expect(summary.completionPercentage).toBe(25);

    expect(statusDistribution).toHaveLength(4);
    expect(priorityDistribution).toHaveLength(4);
  });
});
