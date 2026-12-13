import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AuthService } from '../services/index.ts';
import { Public } from './public.decorator.ts';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(AuthService) private readonly auth: AuthService,
  ) {}

  public canActivate(context: ExecutionContext): boolean {
    if (this.reflector.get(Public, context.getHandler())) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();

    if (!this.auth.hasValidSession(request.headers.cookie)) {
      throw new UnauthorizedException();
    }

    return true;
  }
}
