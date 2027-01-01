import { ExecutionContext, ForbiddenException, Type } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { BranchesService } from '../branches/branches.service';
import { FleetController } from '../fleet/fleet.controller';
import { LogisticsService } from '../logistics/logistics.service';
import { RatesController } from '../rates/rates.controller';
import { ReservationsController } from '../reservations/reservations.controller';
import { UsersController } from '../users/users.controller';
import { UsersService } from '../users/users.service';
import { ClerkAuthGuard } from './clerk.guard';
import { RolesGuard } from './roles.guard';

async function canCall(controller: Type, method: string, role: string | null) {
  const prisma = { user: { findUnique: jest.fn().mockResolvedValue(role && { role }) } };
  const guard = new RolesGuard(new Reflector(), prisma as any);
  const context = {
    getHandler: () => controller.prototype[method],
    getClass: () => controller,
    switchToHttp: () => ({ getRequest: () => ({ user: { sub: 'clerk-1' } }) }),
  } as unknown as ExecutionContext;
  try {
    return await guard.canActivate(context);
  } catch (err) {
    if (err instanceof ForbiddenException) return false;
    throw err;
  }
}

describe('access control', () => {
  it.each([UsersController, RatesController, FleetController, ReservationsController])(
    '%p checks both sign-in and role',
    (controller) => {
      expect(Reflect.getMetadata('__guards__', controller)).toEqual([ClerkAuthGuard, RolesGuard]);
    },
  );

  it.each([
    // controller, method, role, allowed
    [UsersController, 'update', 'ADMIN', true],
    [UsersController, 'update', 'OPS_MANAGER', false],
    [UsersController, 'update', 'CSE_DRIVER', false],
    [UsersController, 'update', null, false],
    [UsersController, 'create', 'ADMIN', true],
    [UsersController, 'create', 'SALES_REP', false],
    [UsersController, 'findAll', 'SALES_REP', true],
    [UsersController, 'findAll', 'CSE_DRIVER', false],
    [UsersController, 'findOne', 'CSE_DRIVER', false],
    [UsersController, 'getDriverLocations', 'CSE_DRIVER', false],
    [UsersController, 'updateLocation', 'CSE_DRIVER', true],
    [RatesController, 'setRate', 'OPS_MANAGER', true],
    [RatesController, 'setRate', 'SALES_REP', false],
    [RatesController, 'createClass', 'SALES_REP', false],
    [RatesController, 'updateClass', 'CSE_DRIVER', false],
    [RatesController, 'getCurrentRates', 'SALES_REP', true],
    [FleetController, 'create', 'FLEET_COORDINATOR', true],
    [FleetController, 'create', 'CSE_DRIVER', false],
    [FleetController, 'update', 'SALES_REP', false],
    [FleetController, 'updateStatus', 'CSE_DRIVER', false],
    [FleetController, 'addPhoto', 'CSE_DRIVER', false],
    [FleetController, 'deletePhoto', 'CSE_DRIVER', false],
    [FleetController, 'findAll', 'CSE_DRIVER', true],
    [FleetController, 'findAll', null, false],
    [ReservationsController, 'addToSchedule', 'SALES_REP', true],
    [ReservationsController, 'addToSchedule', 'CSE_DRIVER', false],
    [ReservationsController, 'addToSchedule', null, false],
  ])('%p.%s as %s: %s', async (controller, method, role, allowed) => {
    expect(await canCall(controller as Type, method as string, role as string | null)).toBe(allowed);
  });
});

describe('driver location', () => {
  const user = {
    findUnique: jest.fn().mockResolvedValue({ clerkId: 'clerk-1' }),
    update: jest.fn(),
  };
  const service = new UsersService({ user } as any);

  beforeEach(() => user.update.mockClear());

  it('lets a user update their own location', async () => {
    await service.updateLocation('user-1', 'clerk-1', -37.8, 144.9);
    expect(user.update).toHaveBeenCalledTimes(1);
  });

  it("rejects an update to someone else's location", async () => {
    await expect(service.updateLocation('user-1', 'clerk-2', 0, 0)).rejects.toThrow(ForbiddenException);
    expect(user.update).not.toHaveBeenCalled();
  });
});

describe('payment cards', () => {
  it('are not sent with logistics jobs', async () => {
    const delivery = { findMany: jest.fn(), findUnique: jest.fn().mockResolvedValue(null) };
    const service = new LogisticsService({ delivery } as any, {} as any);
    await service.findAll();
    await service.findToday();
    await service.findTodayForDriver('clerk-1');
    await service.findOne('d');
    const calls = [...delivery.findMany.mock.calls, ...delivery.findUnique.mock.calls];
    expect(calls).toHaveLength(4);
    for (const [args] of calls) {
      expect(args.include.reservation.include).not.toHaveProperty('paymentCards');
    }
  });
});

describe('password hashes', () => {
  // Every query must pick user fields explicitly and never pick passwordHash.
  const expectSafe = (select: any) => {
    expect(select).toMatchObject({ id: true, firstName: true });
    expect(select).not.toHaveProperty('passwordHash');
  };

  it('are not selected by the users service', async () => {
    const fn = () => jest.fn().mockResolvedValue({});
    const user = { findMany: fn(), findUnique: fn(), create: fn(), update: fn() };
    const service = new UsersService({ user } as any);
    await service.findAll();
    await service.findOne('u');
    await service.create({} as any);
    await service.update('u', {});
    for (const call of Object.values(user)) expectSafe(call.mock.calls[0][0].select);
  });

  it('are not selected through branches', async () => {
    const branch = { findMany: jest.fn(), findUnique: jest.fn() };
    const service = new BranchesService({ branch } as any);
    await service.findAll();
    await service.findOne('b');
    for (const call of Object.values(branch)) expectSafe(call.mock.calls[0][0].include.users.select);
  });

  it('are not selected through logistics', async () => {
    const delivery = { findMany: jest.fn() };
    await new LogisticsService({ delivery } as any, {} as any).findAll();
    expectSafe(delivery.findMany.mock.calls[0][0].include.driver.select);
  });
});
