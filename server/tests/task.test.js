const request = require('supertest');
const app = require('../app');
const { setupTestDB } = require('./setup');

setupTestDB();

describe('Tasks API (/api/tasks)', () => {
  const setupUserAndProject = async (email = 'dev@devtrack.io') => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Developer',
      email,
      password: 'password123',
    });

    const projectRes = await agent.post('/api/projects').send({
      name: 'API Service',
      description: 'Backend API',
      status: 'Active',
      startDate: '2026-01-01',
      deadline: '2026-06-01',
    });

    return { agent, projectId: projectRes.body.data.project._id };
  };

  it('creates, updates, filters, patches status, and deletes tasks', async () => {
    const { agent, projectId } = await setupUserAndProject();

    // Create two tasks
    const t1 = await agent.post('/api/tasks').send({
      title: 'Implement JWT Auth',
      description: 'HttpOnly cookie auth',
      project: projectId,
      priority: 'High',
      status: 'To Do',
      dueDate: '2026-02-15',
    });
    expect(t1.statusCode).toBe(201);

    const t2 = await agent.post('/api/tasks').send({
      title: 'Write Unit Tests',
      project: projectId,
      priority: 'Low',
      status: 'Completed',
      dueDate: '2026-02-20',
    });
    expect(t2.statusCode).toBe(201);

    // Filter by priority & search
    const filtered = await agent.get('/api/tasks?priority=High&search=JWT');
    expect(filtered.statusCode).toBe(200);
    expect(filtered.body.data.tasks).toHaveLength(1);
    expect(filtered.body.data.tasks[0].title).toBe('Implement JWT Auth');

    // Patch status (Kanban)
    const taskId = t1.body.data.task._id;
    const patchRes = await agent
      .patch(`/api/tasks/${taskId}/status`)
      .send({ status: 'In Progress' });
    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.body.data.task.status).toBe('In Progress');

    // Check project progress updates dynamically (1 of 2 completed = 50%)
    const projectRes = await agent.get(`/api/projects/${projectId}`);
    expect(projectRes.body.data.project.progress).toBe(50);

    // Delete task
    const delRes = await agent.delete(`/api/tasks/${taskId}`);
    expect(delRes.statusCode).toBe(200);
  });

  it('prevents cross-user task access', async () => {
    const { agent: userA, projectId } = await setupUserAndProject('a@dev.io');
    const { agent: userB } = await setupUserAndProject('b@dev.io');

    const created = await userA.post('/api/tasks').send({
      title: 'Private Task',
      project: projectId,
      dueDate: '2026-03-01',
    });
    const taskId = created.body.data.task._id;

    const getRes = await userB.get(`/api/tasks/${taskId}`);
    expect(getRes.statusCode).toBe(403);

    const patchRes = await userB
      .patch(`/api/tasks/${taskId}/status`)
      .send({ status: 'Completed' });
    expect(patchRes.statusCode).toBe(403);
  });

  it('rejects invalid task IDs and invalid status values', async () => {
    const { agent, projectId } = await setupUserAndProject();

    const badId = await agent.get('/api/tasks/invalid123');
    expect(badId.statusCode).toBe(400);

    const created = await agent.post('/api/tasks').send({
      title: 'Valid Task',
      project: projectId,
      dueDate: '2026-03-01',
    });

    const badStatus = await agent
      .patch(`/api/tasks/${created.body.data.task._id}/status`)
      .send({ status: 'NonExistentStatus' });
    expect(badStatus.statusCode).toBe(400);
  });
});
