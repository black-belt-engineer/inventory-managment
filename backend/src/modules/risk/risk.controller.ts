import { Controller, Get, UseGuards } from '@nestjs/common';
import { RiskService } from './risk.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../../common/guards/roles.guard';
import { UserRole } from '../user/entities/user.entity';

@Controller('api/risk')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class RiskController {
  constructor(private readonly riskService: RiskService) {}

  @Get('aging')
  getAging() {
    return this.riskService.getAgingAssets();
  }
}
