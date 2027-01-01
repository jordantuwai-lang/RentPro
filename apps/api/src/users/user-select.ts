import { Prisma } from '@prisma/client';

// The only user fields that may leave the API. Never return a bare `user: true`
// (or an unfiltered user row): that would include passwordHash.
export const SAFE_USER_SELECT = {
  id: true,
  clerkId: true,
  email: true,
  firstName: true,
  lastName: true,
  role: true,
  branchId: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;
