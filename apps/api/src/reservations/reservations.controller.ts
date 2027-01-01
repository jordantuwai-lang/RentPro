import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { ClerkAuthGuard } from '../auth/clerk.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { OPS_ROLES, ALL_STAFF } from '../auth/roles.constants';
import {
  CreateReservationDto,
  UpdateReservationDto,
  MarkOnHireDto,
  AddReservationNoteDto,
  AddPaymentCardDto,
  AddAdditionalDriverDto,
  AddToScheduleDto,
  UploadDocumentDto,
} from './reservations.dto';

@Controller('reservations')
@UseGuards(ClerkAuthGuard, RolesGuard)
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Get()
  @Roles(...OPS_ROLES)
  findAll(@Query('branchId') branchId?: string) {
    return this.reservationsService.findAll(branchId);
  }

  @Get('availability')
  @Roles(...OPS_ROLES)
  checkAvailability(
    @Query('branchId') branchId: string,
    @Query('category') category: string,
    @Query('startDate') startDate: string,
  ) {
    return this.reservationsService.checkAvailability(branchId, category, startDate);
  }

  @Get('next-number')
  @Roles(...OPS_ROLES)
  getNextNumber() {
    return this.reservationsService.getNextNumber();
  }

  @Get('cancellations')
  @Roles(...OPS_ROLES)
  getCancellationReasons(@Query('from') from?: string, @Query('to') to?: string) {
    return this.reservationsService.getCancellationReasons(from, to);
  }

  @Get(':id')
  @Roles(...OPS_ROLES)
  findOne(@Param('id') id: string) {
    return this.reservationsService.findOne(id);
  }

  @Post()
  @Roles('ADMIN','LEADERSHIP','OPS_MANAGER','BRANCH_MANAGER','CLAIMS_TEAM_IN','SALES_REP','FLEET_COORDINATOR')
  create(@Body() body: CreateReservationDto) {
    return this.reservationsService.create(body);
  }

  @Patch(':id')
  @Roles('ADMIN','LEADERSHIP','OPS_MANAGER','BRANCH_MANAGER','CLAIMS_TEAM_IN','SALES_REP','FLEET_COORDINATOR')
  update(@Param('id') id: string, @Body() body: UpdateReservationDto) {
    return this.reservationsService.update(id, body);
  }

  @Patch(':id/cancel')
  @Roles('ADMIN','LEADERSHIP','OPS_MANAGER','BRANCH_MANAGER')
  cancel(@Param('id') id: string) {
    return this.reservationsService.cancel(id);
  }

  @Post(':id/on-hire')
  @Roles(...ALL_STAFF)
  markOnHire(@Param('id') id: string, @Body() body: MarkOnHireDto) {
    return this.reservationsService.markOnHire(id, body);
  }

  @Get(':id/notes')
  @Roles(...OPS_ROLES)
  getNotes(@Param('id') id: string) {
    return this.reservationsService.getNotes(id);
  }

  @Post(':id/notes')
  @Roles(...OPS_ROLES)
  addNote(@Param('id') id: string, @Body() body: AddReservationNoteDto) {
    return this.reservationsService.addNote(id, body);
  }

  @Post(':id/cards')
  @Roles('ADMIN','LEADERSHIP','OPS_MANAGER','BRANCH_MANAGER','CLAIMS_TEAM_IN','FLEET_COORDINATOR')
  addPaymentCard(@Param('id') id: string, @Body() body: AddPaymentCardDto) {
    return this.reservationsService.addPaymentCard(id, body);
  }

  @Delete(':id/cards/:cardId')
  @Roles('ADMIN','LEADERSHIP','OPS_MANAGER','BRANCH_MANAGER')
  deletePaymentCard(@Param('cardId') cardId: string) {
    return this.reservationsService.deletePaymentCard(cardId);
  }

  @Post(':id/drivers')
  @Roles('ADMIN','LEADERSHIP','OPS_MANAGER','BRANCH_MANAGER','CLAIMS_TEAM_IN','FLEET_COORDINATOR')
  addAdditionalDriver(@Param('id') id: string, @Body() body: AddAdditionalDriverDto) {
    return this.reservationsService.addAdditionalDriver(id, body);
  }

  @Delete(':id/drivers/:driverId')
  @Roles('ADMIN','LEADERSHIP','OPS_MANAGER','BRANCH_MANAGER')
  deleteAdditionalDriver(@Param('driverId') driverId: string) {
    return this.reservationsService.deleteAdditionalDriver(driverId);
  }

  @Post(':id/licence-photo')
  @Roles(...ALL_STAFF)
  uploadLicencePhoto(@Param('id') id: string, @Body('url') url: string) {
    return this.reservationsService.uploadLicencePhoto(id, url);
  }

  @Get(':id/licence-photo')
  @Roles(...ALL_STAFF)
  getLicencePhoto(@Param('id') id: string) {
    return this.reservationsService.getLicencePhoto(id);
  }

  @Post(':id/authority-to-act')
  @Roles(...ALL_STAFF)
  uploadAuthorityToAct(@Param('id') id: string, @Body() body: UploadDocumentDto) {
    return this.reservationsService.uploadDocument(id, 'authorityToAct', body);
  }

  @Delete(':id/authority-to-act')
  @Roles(...ALL_STAFF)
  removeAuthorityToAct(@Param('id') id: string) {
    return this.reservationsService.removeDocument(id, 'authorityToAct');
  }

  @Post(':id/rental-agreement')
  @Roles(...ALL_STAFF)
  uploadRentalAgreement(@Param('id') id: string, @Body() body: UploadDocumentDto) {
    return this.reservationsService.uploadDocument(id, 'rentalAgreement', body);
  }

  @Delete(':id/rental-agreement')
  @Roles(...ALL_STAFF)
  removeRentalAgreement(@Param('id') id: string) {
    return this.reservationsService.removeDocument(id, 'rentalAgreement');
  }

  @Post(':id/schedule')
  @Roles(...OPS_ROLES)
  addToSchedule(@Param('id') id: string, @Body() body: AddToScheduleDto) {
    return this.reservationsService.addToSchedule(id, body);
  }
}

