import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateAssetDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  name: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  type: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  category: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  serialNumber: string;
}
