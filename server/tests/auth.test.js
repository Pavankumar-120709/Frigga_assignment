const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const { setupTestDB } = require('./setup');

setupTestDB();

describe('Authentication API (/api/auth)', () => {
  const sampleUser = {
    name: 'Alice Johnson',
    email: 'alice@devtrack.io',
    password: 'password123',
  };

  it('registers a new user and sets an HttpOnly cookie', async () => {
    const res = await request(app).post('/api/auth/register').send(sampleUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(sampleUser.email);
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/i);
  });

  it('rejects duplicate email registration', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);
    const res = await request(app).post('/api/auth/register').send(sampleUser);

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('validates registration input', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'bad-email', password: '123' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
  });

  it('logs in with valid credentials and accesses /api/auth/me', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(sampleUser);

    const loginRes = await agent.post('/api/auth/login').send({
      email: sampleUser.email,
      password: sampleUser.password,
    });

    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.success).toBe(true);

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.statusCode).toBe(200);
    expect(meRes.body.data.user.email).toBe(sampleUser.email);
  });

  it('rejects invalid login credentials', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);

    const res = await request(app).post('/api/auth/login').send({
      email: sampleUser.email,
      password: 'wrongpassword',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('blocks unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('handles expired or invalid JWT tokens', async () => {
    const expiredToken = jwt.sign(
      { id: '507f1f77bcf86cd799439011' },
      process.env.JWT_SECRET,
      { expiresIn: '-1s' }
    );

    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`token=${expiredToken}`]);

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/expired/i);
  });

  it('clears auth cookie on logout', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(sampleUser);

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.statusCode).toBe(200);

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.statusCode).toBe(401);
  });
});
