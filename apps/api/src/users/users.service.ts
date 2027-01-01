import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto, UpdateUserDto } from './users.dto';
import { SAFE_USER_SELECT } from './user-select';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      select: { ...SAFE_USER_SELECT, branch: true },
    });
  }

  findOne(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { ...SAFE_USER_SELECT, branch: true },
    });
  }

  create(data: CreateUserDto) {
    return this.prisma.user.create({ data, select: SAFE_USER_SELECT });
  }

  update(id: string, data: UpdateUserDto) {
    return this.prisma.user.update({
      where: { id },
      data,
      select: SAFE_USER_SELECT,
    });
  }

  // ─── Driver location ──────────────────────────────────────────────────────────

  async updateLocation(id: string, clerkId: string, lat: number, lng: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { clerkId: true },
    });
    if (!clerkId || user?.clerkId !== clerkId) {
      throw new ForbiddenException('You can only update your own location');
    }
    return this.prisma.user.update({
      where: { id },
      data: {
        lat,
        lng,
        locationUpdatedAt: new Date(),
      },
      select: { id: true, lat: true, lng: true, locationUpdatedAt: true },
    });
  }

  // Returns all CSE_DRIVER users with a location reported in the last 2 hours
  getDriverLocations() {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    return this.prisma.user.findMany({
      where: {
        role: 'CSE_DRIVER',
        lat: { not: null },
        lng: { not: null },
        locationUpdatedAt: { gte: twoHoursAgo },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        lat: true,
        lng: true,
        locationUpdatedAt: true,
        branch: { select: { name: true } },
      },
    });
  }
}

