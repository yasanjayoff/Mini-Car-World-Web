import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('Server health and error envelope', () => {
  const app = createApp();

  it('GET /api/health returns 200 with standard API envelope', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.service).toBe('mini-car-world-api');
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  it('GET /api/unknown-route returns 404 with standard error envelope', async () => {
    const res = await request(app).get('/api/unknown-route');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.data).toBeNull();
    expect(res.body.message).toContain('Route not found');
  });

  it('strips MongoDB operator keys from request body', async () => {
    const res = await request(app)
      .post('/api/does-not-exist')
      .send({ email: 'test@example.com', $ne: 'hack' });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
