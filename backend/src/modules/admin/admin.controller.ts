import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

class AdminOverviewDto {
  @ApiProperty()
  totalUsers!: number;

  @ApiProperty()
  studentCount!: number;

  @ApiProperty()
  adminCount!: number;

  @ApiProperty()
  activeSessions!: number;
}

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('overview')
  @ApiOkResponse({ type: AdminOverviewDto })
  async getOverview(): Promise<AdminOverviewDto> {
    const [totalUsers, studentCount, adminCount, activeSessions] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { role: Role.STUDENT } }),
        this.prisma.user.count({ where: { role: Role.ADMIN } }),
        this.prisma.refreshToken.count({
          where: {
            revokedAt: null,
            expiresAt: { gt: new Date() },
          },
        }),
      ]);

    return {
      totalUsers,
      studentCount,
      adminCount,
      activeSessions,
    };
  }
}
