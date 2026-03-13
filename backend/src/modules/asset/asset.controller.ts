import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AssetService } from './asset.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../../common/guards/roles.guard';
import { UserRole } from '../user/entities/user.entity';
import { RequestUser } from '../auth/jwt.strategy';
import { runWithAuditContext } from '../../common/audit-context';
import { createAssetSchema, CreateAssetDto } from './dto/create-asset.dto';
import { updateStatusSchema, UpdateStatusDto } from './dto/update-status.dto';

@Controller('api/assets')
@UseGuards(JwtAuthGuard)
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  async findAll() {
    return this.assetService.findAll();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  async findOne(@Param('id') id: string) {
    return this.assetService.findOne(id);
  }

  @Get(':id/log')
  @Roles(UserRole.ADMIN)
  async getLog(@Param('id') id: string) {
    return this.assetService.getLog(id);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async create(@Body() body: unknown, @Req() req: { user: RequestUser }) {
    const dto = createAssetSchema.parse(body) as CreateAssetDto;
    return runWithAuditContext(req.user.id, () => this.assetService.create(dto));
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  async updateStatus(
    @Param('id') id: string,
    @Body() body: unknown,
    @Req() req: { user: RequestUser },
  ) {
    const dto = updateStatusSchema.parse(body) as UpdateStatusDto;
    return runWithAuditContext(req.user.id, () =>
      this.assetService.updateStatus(id, dto),
    );
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async remove(@Param('id') id: string, @Req() req: { user: RequestUser }) {
    return runWithAuditContext(req.user.id, () => this.assetService.remove(id));
  }
}
