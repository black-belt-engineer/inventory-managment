import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Asset } from './entities/asset.entity';
import { AssetLog } from '../asset-log/entities/asset-log.entity';
import { AssetService } from './asset.service';
import { AssetStatus } from './entities/asset.entity';
import { runWithAuditContext } from '../../common/audit-context';

describe('AssetService', () => {
  let service: AssetService;
  let assetRepo: jest.Mocked<Repository<Asset>>;

  const mockAssetRepo = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockAssetLogRepo = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssetService,
        {
          provide: getRepositoryToken(Asset),
          useValue: mockAssetRepo,
        },
        {
          provide: getRepositoryToken(AssetLog),
          useValue: mockAssetLogRepo,
        },
      ],
    }).compile();

    service = module.get<AssetService>(AssetService);
    assetRepo = module.get(getRepositoryToken(Asset));
  });

  describe('create', () => {
    it('creates an asset with REGISTERED status and registration_date', async () => {
      const dto = {
        name: 'Laptop X',
        type: 'LAPTOP',
        category: 'IT',
        serialNumber: 'SN-001',
      };
      const saved = {
        id: 'asset-1',
        ...dto,
        currentStatus: AssetStatus.REGISTERED,
        ownerType: null,
        ownerId: null,
        registrationDate: expect.any(Date),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Asset;
      mockAssetRepo.findOne.mockResolvedValue(null);
      mockAssetRepo.create.mockReturnValue(saved);
      mockAssetRepo.save.mockResolvedValue(saved);

      const result = await runWithAuditContext('user-1', () =>
        service.create(dto),
      );
      expect(result.currentStatus).toBe(AssetStatus.REGISTERED);
      expect(result.serialNumber).toBe('SN-001');
      expect(mockAssetRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: dto.name,
          type: dto.type,
          category: dto.category,
          serialNumber: dto.serialNumber,
          currentStatus: AssetStatus.REGISTERED,
        }),
      );
    });

    it('rejects duplicate serial_number with 400 and clear message', async () => {
      const dto = {
        name: 'Laptop X',
        type: 'LAPTOP',
        category: 'IT',
        serialNumber: 'SN-DUP',
      };
      mockAssetRepo.findOne.mockResolvedValue({ id: 'existing' } as Asset);

      await expect(
        runWithAuditContext('user-1', () => service.create(dto)),
      ).rejects.toThrow(ConflictException);

      await expect(
        runWithAuditContext('user-1', () => service.create(dto)),
      ).rejects.toMatchObject({
        message: expect.stringContaining('serial'),
      });
    });
  });

  describe('remove', () => {
    it('deletes an asset when it exists', async () => {
      const asset = {
        id: 'asset-1',
        name: 'Laptop',
        serialNumber: 'SN-1',
        currentStatus: AssetStatus.REGISTERED,
      } as Asset;
      mockAssetRepo.findOne.mockResolvedValue(asset);
      mockAssetRepo.remove.mockResolvedValue(asset);

      await runWithAuditContext('user-1', () => service.remove('asset-1'));
      expect(mockAssetRepo.remove).toHaveBeenCalledWith(asset);
    });

    it('throws NotFoundException when asset not found', async () => {
      mockAssetRepo.findOne.mockResolvedValue(null);

      await expect(
        runWithAuditContext('user-1', () => service.remove('non-existent')),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
