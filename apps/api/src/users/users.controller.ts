import { Controller, Get, Post, Body, Param, Patch, Req, UseGuards, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';
import { ClerkAuthGuard } from '../auth/clerk.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ALL_STAFF, OPS_ROLES } from '../auth/roles.constants';
import { CreateUserDto, UpdateUserDto } from './users.dto';

@Controller('users')
@UseGuards(ClerkAuthGuard, RolesGuard)
@Roles('ADMIN') // default for every route; reads and location are opened up below
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(...OPS_ROLES)
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @Roles(...OPS_ROLES)
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Post()
  create(@Body() body: CreateUserDto) {
    return this.usersService.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateUserDto) {
    return this.usersService.update(id, body);
  }

  // ─── GPS location ─────────────────────────────────────────────────────────────

  // Called by the driver's mobile app every ~15 seconds.
  // Callers can only report their own location.
  @Patch(':id/location')
  @Roles(...ALL_STAFF)
  updateLocation(
    @Req() req: { user: { sub: string } },
    @Param('id') id: string,
    @Body('lat') lat: number,
    @Body('lng') lng: number,
  ) {
    if (lat == null || lng == null) {
      throw new BadRequestException('lat and lng are required');
    }
    return this.usersService.updateLocation(id, req.user.sub, lat, lng);
  }

  // Polled by the ops map page every 15 seconds — returns only active drivers
  @Get('drivers/locations')
  @Roles(...OPS_ROLES)
  getDriverLocations() {
    return this.usersService.getDriverLocations();
  }
}

