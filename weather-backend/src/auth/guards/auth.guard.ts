import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { authCookieName } from '../domain/index.ts';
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
    const token = this.readTokenFromCookie(request.headers.cookie);

    this.checkToken(token);

    return true;
  }

  private checkToken(token: string | undefined): void {
    if (!token || !this.auth.verifyToken(token)) {
      throw new UnauthorizedException();
    }
  }

  private readTokenFromCookie(
    cookieHeader: string | undefined,
  ): string | undefined {
    const cookiePrefix = `${authCookieName}=`;

    return cookieHeader
      ?.split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(cookiePrefix))
      ?.slice(cookiePrefix.length);
  }
}
