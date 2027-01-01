import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBranchDto, UpdateBranchDto } from './branches.dto';
import { SAFE_USER_SELECT } from '../users/user-select';

const BRANCH_INCLUDE = { users: { select: SAFE_USER_SELECT }, vehicles: true } as const;

@Injectable()
export class BranchesService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.branch.findMany({
      include: BRANCH_INCLUDE,
    });
  }

  findOne(id: string) {
    return this.prisma.branch.findUnique({
      where: { id },
      include: BRANCH_INCLUDE,
    });
  }

  create(data: CreateBranchDto) {
    return this.prisma.branch.create({ data });
  }

  update(id: string, data: UpdateBranchDto) {
    return this.prisma.branch.update({
      where: { id },
      data,
    });
  }
}
