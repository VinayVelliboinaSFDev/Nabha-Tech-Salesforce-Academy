import type { Role } from '@prisma/client';
import type { Request } from 'express';

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: Role;
  type: 'access';
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  createdAt: Date;
}

export interface RequestWithUser extends Request {
  user: AuthenticatedUser;
}
