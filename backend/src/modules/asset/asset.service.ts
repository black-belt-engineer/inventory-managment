import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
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

  async findAll(employeeId?: string | null): Promise<Asset[]> {
    if (employeeId != null) {
      return this.assetRepo.find({
        where: { ownerType: OwnerType.EMPLOYEE, ownerId: employeeId },
        order: { createdAt: 'DESC' },
      });
    }
    return this.assetRepo.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(
    id: string,
    options?: { role: string; employeeId?: string | null },
  ): Promise<Asset> {
    const asset = await this.assetRepo.findOne({ where: { id } });
    if (!asset) throw new NotFoundException('Asset not found');
    if (
      options?.role === 'EMPLOYEE' &&
      (asset.ownerType !== OwnerType.EMPLOYEE ||
        asset.ownerId !== options.employeeId)
    ) {
      throw new ForbiddenException('You do not have access to this asset');
    }
    return asset;
  }

  async updateStatus(
    id: string,
    dto: UpdateStatusDto,
    caller?: { role: string; employeeId: string | null },
  ): Promise<Asset> {
    const asset = await this.findOne(id, {
      role: caller?.role ?? 'ADMIN',
      employeeId: caller?.employeeId,
    });
    const allowed = canTransition(asset.currentStatus, dto.status, {
      ownerType: dto.ownerType,
      ownerId: dto.ownerId,
    });
    if (!allowed) {
      throw new BadRequestException(
        `Invalid status transition from ${asset.currentStatus} to ${dto.status}`,
      );
    }
    if (caller?.role === 'EMPLOYEE') {
      if (asset.ownerType !== OwnerType.EMPLOYEE || asset.ownerId !== caller.employeeId) {
        throw new ForbiddenException('You can only change status of assets assigned to you');
      }
      if (asset.currentStatus !== AssetStatus.ASSIGNED || dto.status !== AssetStatus.IN_REPAIR) {
        throw new BadRequestException(
          'Employees can only mark an assigned asset as In Repair',
        );
      }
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
