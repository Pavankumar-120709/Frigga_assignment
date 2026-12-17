const request = require('supertest');
const app = require('../app');
const { setupTestDB } = require('./setup');

setupTestDB();

describe('Projects API (/api/projects)', () => {
  const registerUser = async (email = 'owner@devtrack.io') => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Project Owner',
      email,
      password: 'password123',
    });
    return agent;
  };

  const validProject = {
    name: 'DevTrack SaaS',
    description: 'Core platform build',
    status: 'Active',
    startDate: '2026-01-01',
    deadline: '2026-03-01',
  };

  it('performs full project CRUD lifecycle', async () => {
    const agent = await registerUser();

    // Create
    const createRes = await agent.post('/api/projects').send(validProject);
    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.data.project.name).toBe(validProject.name);
    expect(createRes.body.data.project.progress).toBe(0);

    const projectId = createRes.body.data.project._id;

    // List
    const listRes = await agent.get('/api/projects');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.projects).toHaveLength(1);

    // Get by ID
    const getRes = await agent.get(`/api/projects/${projectId}`);
    expect(getRes.statusCode).toBe(200);
    expect(getRes.body.data.project._id).toBe(projectId);

    // Update
    const updateRes = await agent
      .put(`/api/projects/${projectId}`)
      .send({ status: 'Completed', name: 'DevTrack v2' });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.data.project.status).toBe('Completed');
    expect(updateRes.body.data.project.name).toBe('DevTrack v2');

    // Delete
    const deleteRes = await agent.delete(`/api/projects/${projectId}`);
    expect(deleteRes.statusCode).toBe(200);

    const afterDelete = await agent.get(`/api/projects/${projectId}`);
    expect(afterDelete.statusCode).toBe(404);
  });

  it('prevents unauthorized cross-user access to projects', async () => {
    const ownerAgent = await registerUser('owner1@devtrack.io');
    const otherAgent = await registerUser('other@devtrack.io');

    const createRes = await ownerAgent.post('/api/projects').send(validProject);
    const projectId = createRes.body.data.project._id;

    const getRes = await otherAgent.get(`/api/projects/${projectId}`);
    expect(getRes.statusCode).toBe(403);

    const putRes = await otherAgent
      .put(`/api/projects/${projectId}`)
      .send({ name: 'Hijacked' });
    expect(putRes.statusCode).toBe(403);

    const delRes = await otherAgent.delete(`/api/projects/${projectId}`);
    expect(delRes.statusCode).toBe(403);
  });

  it('returns 400 for invalid MongoDB project IDs and validation errors', async () => {
    const agent = await registerUser();

    const invalidIdRes = await agent.get('/api/projects/not-a-valid-id');
    expect(invalidIdRes.statusCode).toBe(400);

    const badDateRes = await agent.post('/api/projects').send({
      ...validProject,
      startDate: '2026-05-01',
      deadline: '2026-01-01',
    });
    expect(badDateRes.statusCode).toBe(400);
  });
});
