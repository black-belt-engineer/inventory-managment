import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RiskService, getAgingThresholdDate } from './risk.service';
import { Asset } from '../asset/entities/asset.entity';

describe('RiskService', () => {
  let service: RiskService;
  let assetRepo: jest.Mocked<Repository<Asset>>;

  const mockAssetRepo = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RiskService,
        {
          provide: getRepositoryToken(Asset),
          useValue: mockAssetRepo,
        },
      ],
    }).compile();

    service = module.get<RiskService>(RiskService);
    assetRepo = module.get(getRepositoryToken(Asset));
  });

  describe('getAgingThresholdDate', () => {
    it('returns a date 3 years before the current date', () => {
      const now = new Date(2025, 2, 15); // 15 Mar 2025
      jest.useFakeTimers();
      jest.setSystemTime(now);

      const threshold = getAgingThresholdDate();

      expect(threshold.getFullYear()).toBe(2022);
      expect(threshold.getMonth()).toBe(2);
      expect(threshold.getDate()).toBe(15);

      jest.useRealTimers();
    });

    it('produces a date such that assets with registration_date before it are aging', () => {
      const threshold = getAgingThresholdDate();
      const now = new Date();
      const threeYearsMs = 3 * 365.25 * 24 * 60 * 60 * 1000;
      expect(now.getTime() - threshold.getTime()).toBeGreaterThanOrEqual(
        threeYearsMs - 24 * 60 * 60 * 1000,
      );
    });
  });

  describe('getAgingAssets', () => {
    it('queries assets with registrationDate less than threshold', async () => {
      const aging = [
        {
          id: 'a1',
          name: 'Old Laptop',
          registrationDate: new Date('2020-01-01'),
        } as Asset,
      ];
      mockAssetRepo.find.mockResolvedValue(aging);

      const result = await service.getAgingAssets();

      expect(result).toEqual(aging);
      expect(mockAssetRepo.find).toHaveBeenCalledTimes(1);
      const call = mockAssetRepo.find.mock.calls[0][0];
      expect(call.where).toHaveProperty('registrationDate');
      expect(call.order).toEqual({ registrationDate: 'ASC' });
    });
  });
});
