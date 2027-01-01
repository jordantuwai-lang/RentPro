import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { FleetService } from './fleet.service';
import { ClerkAuthGuard } from '../auth/clerk.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ALL_STAFF, FLEET_ROLES } from '../auth/roles.constants';
import { CreateVehicleDto, UpdateVehicleDto, UpdateVehicleStatusDto, AddPhotoDto } from './fleet.dto';

@Controller('fleet')
@UseGuards(ClerkAuthGuard, RolesGuard)
@Roles(...FLEET_ROLES) // default for every route; reads are opened up below
export class FleetController {
  constructor(private readonly fleetService: FleetService) {}

  @Get()
  @Roles(...ALL_STAFF)
  findAll(@Query('branchId') branchId?: string) {
    return this.fleetService.findAll(branchId);
  }

  @Get('summary')
  @Roles(...ALL_STAFF)
  getSummary(@Query('branchId') branchId?: string) {
    return this.fleetService.getFleetSummary(branchId);
  }

  @Get(':id')
  @Roles(...ALL_STAFF)
  findOne(@Param('id') id: string) {
    return this.fleetService.findOne(id);
  }

  @Post()
  create(@Body() body: CreateVehicleDto) {
    return this.fleetService.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateVehicleDto) {
    return this.fleetService.update(id, body);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: UpdateVehicleStatusDto) {
    return this.fleetService.updateStatus(id, body);
  }

  @Get(':id/photos')
  @Roles(...ALL_STAFF)
  getPhotos(@Param('id') id: string) {
    return this.fleetService.getPhotos(id);
  }

  @Post(':id/photos')
  addPhoto(@Param('id') id: string, @Body() body: AddPhotoDto) {
    return this.fleetService.addPhoto(id, body);
  }

  @Delete(':id/photos/:photoId')
  deletePhoto(@Param('photoId') photoId: string) {
    return this.fleetService.deletePhoto(photoId);
  }
}

