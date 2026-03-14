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
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Controller('api/assets')
@UseGuards(JwtAuthGuard)
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  async findAll(@Req() req: { user: RequestUser }) {
    const isEmployee = req.user.role === UserRole.EMPLOYEE;
    return this.assetService.findAll(
      isEmployee ? req.user.employeeId ?? undefined : undefined,
    );
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  async findOne(
    @Param('id') id: string,
    @Req() req: { user: RequestUser },
  ) {
    return this.assetService.findOne(id, {
      role: req.user.role,
      employeeId: req.user.employeeId,
    });
  }

  @Get(':id/log')
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  async getLog(
    @Param('id') id: string,
    @Req() req: { user: RequestUser },
  ) {
    await this.assetService.findOne(id, {
      role: req.user.role,
      employeeId: req.user.employeeId,
    });
    return this.assetService.getLog(id);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async create(@Body() dto: CreateAssetDto, @Req() req: { user: RequestUser }) {
    return runWithAuditContext(req.user.id, () => this.assetService.create(dto));
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.EMPLOYEE)
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateStatusDto,
    @Req() req: { user: RequestUser },
  ) {
    return runWithAuditContext(
      req.user.id,
      () =>
        this.assetService.updateStatus(id, dto, {
          role: req.user.role,
          employeeId: req.user.employeeId ?? null,
        }),
      { statusChangeDescription: dto.description },
    );
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async remove(@Param('id') id: string, @Req() req: { user: RequestUser }) {
    return runWithAuditContext(req.user.id, () => this.assetService.remove(id));
  }
}
