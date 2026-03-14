import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Asset } from '../asset/entities/asset.entity';

const AGING_THRESHOLD_YEARS = 3;

/**
 * Returns the date boundary: assets with registration_date strictly before this date are "Aging".
 * Aging = (Date.now() - registration_date) > 3 years  =>  registration_date < (now - 3 years).
 */
export function getAgingThresholdDate(): Date {
  const d = new Date();
  d.setFullYear(d.getFullYear() - AGING_THRESHOLD_YEARS);
  d.setHours(23, 59, 59, 999);
  return d;
}

@Injectable()
export class RiskService {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
  ) {}

  /**
   * Assets where registration_date < (now - 3 years).
   */
  async getAgingAssets(): Promise<Asset[]> {
    const threshold = getAgingThresholdDate();
    return this.assetRepo.find({
      where: { registrationDate: LessThan(threshold) },
      order: { registrationDate: 'ASC' },
    });
  }
}
