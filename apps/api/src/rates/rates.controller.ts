import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { RatesService } from './rates.service';
import { ClerkAuthGuard } from '../auth/clerk.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { OPS_ROLES, RATE_ADMIN_ROLES } from '../auth/roles.constants';
import { CreateVehicleClassDto, UpdateVehicleClassDto, SetRateDto } from './rates.dto';

@Controller('rates')
@UseGuards(ClerkAuthGuard, RolesGuard)
@Roles(...RATE_ADMIN_ROLES) // default for every route; reads are opened up below
export class RatesController {
  constructor(private readonly ratesService: RatesService) {}

  @Get('classes')
  @Roles(...OPS_ROLES)
  findAllClasses() {
    return this.ratesService.findAllClasses();
  }

  @Post('classes')
  createClass(@Body() body: CreateVehicleClassDto) {
    return this.ratesService.createClass(body);
  }

  @Patch('classes/:id')
  updateClass(@Param('id') id: string, @Body() body: UpdateVehicleClassDto) {
    return this.ratesService.updateClass(id, body);
  }

  @Get('history')
  @Roles(...OPS_ROLES)
  getRateHistory(
    @Query('branchId') branchId: string,
    @Query('vehicleClassId') vehicleClassId: string,
  ) {
    return this.ratesService.getRateHistory(branchId, vehicleClassId);
  }

  @Get()
  @Roles(...OPS_ROLES)
  getCurrentRates(@Query('branchId') branchId: string) {
    return this.ratesService.getCurrentRates(branchId);
  }

  @Post()
  setRate(@Body() body: SetRateDto) {
    return this.ratesService.setRate(body);
  }
}
