import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset, AssetStatus, OwnerType } from './entities/asset.entity';
import { AssetLog } from '../asset-log/entities/asset-log.entity';
import { canTransition } from './domain/asset-status-machine';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
    @InjectRepository(AssetLog)
    private readonly assetLogRepo: Repository<AssetLog>,
  ) {}

  async create(dto: CreateAssetDto): Promise<Asset> {
    const existing = await this.assetRepo.findOne({
      where: { serialNumber: dto.serialNumber },
    });
    if (existing) {
      throw new ConflictException(
        'An asset with this serial number already exists',
      );
    }
    const entity = this.assetRepo.create({
      name: dto.name,
      type: dto.type,
      category: dto.category,
      serialNumber: dto.serialNumber,
      currentStatus: AssetStatus.REGISTERED,
      ownerType: null,
      ownerId: null,
      registrationDate: new Date(),
    });
    return this.assetRepo.save(entity);
  }

  async findAll(): Promise<Asset[]> {
    return this.assetRepo.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Asset> {
    const asset = await this.assetRepo.findOne({ where: { id } });
    if (!asset) throw new NotFoundException('Asset not found');
    return asset;
  }

  async updateStatus(id: string, dto: UpdateStatusDto): Promise<Asset> {
    const asset = await this.findOne(id);
    const allowed = canTransition(asset.currentStatus, dto.status, {
      ownerType: dto.ownerType,
      ownerId: dto.ownerId,
    });
    if (!allowed) {
      throw new BadRequestException(
        `Invalid status transition from ${asset.currentStatus} to ${dto.status}`,
      );
    }
    asset.currentStatus = dto.status;
    if (dto.status === AssetStatus.ASSIGNED && dto.ownerType != null && dto.ownerId != null) {
      asset.ownerType = dto.ownerType;
      asset.ownerId = dto.ownerId;
    }
    if (dto.status === AssetStatus.REGISTERED) {
      asset.ownerType = null;
      asset.ownerId = null;
    }
    return this.assetRepo.save(asset);
  }

  async getLog(assetId: string): Promise<AssetLog[]> {
    await this.findOne(assetId);
    return this.assetLogRepo.find({
      where: { assetId },
      order: { timestamp: 'DESC' },
    });
  }

  async remove(id: string): Promise<void> {
    const asset = await this.findOne(id);
    await this.assetRepo.remove(asset);
  }
}
