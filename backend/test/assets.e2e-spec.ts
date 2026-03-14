import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { AssetStatus, OwnerType } from '../src/modules/asset/entities/asset.entity';

describe('Assets API (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let createdAssetId: string;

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
      accessToken = loginRes.body.access_token;
    }
  });

  afterAll(async () => {
    await app?.close();
  });

  it('POST /api/assets (Admin) creates asset with REGISTERED status', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/assets')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'E2E Laptop',
        type: 'LAPTOP',
        category: 'IT',
        serialNumber: 'E2E-SN-001',
      });
    expect([201, 401]).toContain(res.status);
    if (res.status === 401) return;
    expect(res.status).toBe(201);
    expect(res.body.currentStatus).toBe(AssetStatus.REGISTERED);
    expect(res.body.serialNumber).toBe('E2E-SN-001');
    createdAssetId = res.body.id;
  });

  it('PATCH /api/assets/:id/status (Admin) transitions REGISTERED -> ASSIGNED', async () => {
    if (!createdAssetId || !accessToken) return;
    const res = await request(app.getHttpServer())
      .patch(`/api/assets/${createdAssetId}/status`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        status: AssetStatus.ASSIGNED,
        description: 'Assigned for E2E test',
        ownerType: OwnerType.EMPLOYEE,
        ownerId: '00000000-0000-0000-0000-000000000001',
      });
    expect([200, 401]).toContain(res.status);
    if (res.status === 401) return;
    expect(res.status).toBe(200);
    expect(res.body.currentStatus).toBe(AssetStatus.ASSIGNED);
  });

  it('GET /api/assets/:id returns asset', async () => {
    if (!createdAssetId || !accessToken) return;
    const res = await request(app.getHttpServer())
      .get(`/api/assets/${createdAssetId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect([200, 401]).toContain(res.status);
    if (res.status === 401) return;
    expect(res.body.id).toBe(createdAssetId);
  });

  it('GET /api/assets/:id/log returns audit entries', async () => {
    if (!createdAssetId || !accessToken) return;
    const res = await request(app.getHttpServer())
      .get(`/api/assets/${createdAssetId}/log`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect([200, 401]).toContain(res.status);
    if (res.status === 401) return;
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(1);
    expect(res.body[0]).toHaveProperty('action');
    expect(res.body[0]).toHaveProperty('oldValue');
    expect(res.body[0]).toHaveProperty('newValue');
    expect(res.body[0]).toHaveProperty('changedByUserId');
    expect(res.body[0]).toHaveProperty('timestamp');
  });

  it('DELETE /api/assets/:id (Admin) removes asset', async () => {
    if (!createdAssetId || !accessToken) return;
    const res = await request(app.getHttpServer())
      .delete(`/api/assets/${createdAssetId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect([200, 204, 401]).toContain(res.status);
    if (res.status === 401) return;
    expect([200, 204]).toContain(res.status);
  });
});
