import { IsEnum, IsString, IsUUID, MinLength, ValidateIf } from 'class-validator';
import { AssetStatus, OwnerType } from '../entities/asset.entity';

export class UpdateStatusDto {
  @IsEnum(AssetStatus)
  status: AssetStatus;

  @IsString()
  @MinLength(1, { message: 'Description is required when changing status' })
  description: string;

  @ValidateIf((o) => o.status === AssetStatus.ASSIGNED)
  @IsEnum(OwnerType)
  ownerType?: OwnerType;

  @ValidateIf((o) => o.status === AssetStatus.ASSIGNED)
  @IsString()
  @IsUUID()
  ownerId?: string;
}
