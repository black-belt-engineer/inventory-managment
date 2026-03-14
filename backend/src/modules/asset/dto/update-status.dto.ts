import { IsEnum, IsString, IsUUID, ValidateIf } from 'class-validator';
import { AssetStatus, OwnerType } from '../entities/asset.entity';

export class UpdateStatusDto {
  @IsEnum(AssetStatus)
  status: AssetStatus;

  @ValidateIf((o) => o.status === AssetStatus.ASSIGNED)
  @IsEnum(OwnerType)
  ownerType?: OwnerType;

  @ValidateIf((o) => o.status === AssetStatus.ASSIGNED)
  @IsString()
  @IsUUID()
  ownerId?: string;
}
