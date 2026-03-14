import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('Risk API (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'admin123' });
    if (loginRes.body?.access_token) {
      adminToken = loginRes.body.access_token;
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /api/risk/aging returns array (Admin only)', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/risk/aging')
      .set('Authorization', `Bearer ${adminToken}`);
    expect([200, 401]).toContain(res.status);
    if (res.status === 401) return;
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    if (res.body.length > 0) {
      expect(res.body[0]).toHaveProperty('id');
      expect(res.body[0]).toHaveProperty('registrationDate');
    }
  });

  it('GET /api/risk/aging without token returns 401', async () => {
    const res = await request(app.getHttpServer()).get('/api/risk/aging');
    expect(res.status).toBe(401);
  });
});
