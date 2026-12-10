const request = require('supertest');
const app = require('../app');

describe('TaskApp', () => {
  test('serves the task tracker', async () => {
    const response = await request(app).get('/');
    expect(response.statusCode).toBe(200);
    expect(response.text).toContain('Make room for');
  });

  test('health endpoint returns status and app version', async () => {
    const response = await request(app).get('/health');
    expect(response.statusCode).toBe(200);
    expect(response.body).toMatchObject({ status: 'ok', version: '1.1.0' });
  });

  test('creates a task and returns it in the task list', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'Deploy TaskApp' });

    expect(created.statusCode).toBe(201);
    expect(created.body).toMatchObject({ title: 'Deploy TaskApp', done: false });

    const list = await request(app).get('/api/tasks');
    expect(list.body).toContainEqual(created.body);
  });

  test('rejects a blank task title', async () => {
    const response = await request(app).post('/api/tasks').send({ title: ' ' });
    expect(response.statusCode).toBe(400);
    expect(response.body.errors).toContain('title is required');
  });

  test('marks a task complete and deletes it', async () => {
    const created = await request(app)
      .post('/api/tasks')
      .send({ title: 'Check the server' });

    const updated = await request(app)
      .patch(`/api/tasks/${created.body.id}`)
      .send({ done: true });
    expect(updated.statusCode).toBe(200);
    expect(updated.body.done).toBe(true);

    const removed = await request(app).delete(`/api/tasks/${created.body.id}`);
    expect(removed.statusCode).toBe(204);

    const missing = await request(app).patch(`/api/tasks/${created.body.id}`).send({ done: false });
    expect(missing.statusCode).toBe(404);
  });
});
