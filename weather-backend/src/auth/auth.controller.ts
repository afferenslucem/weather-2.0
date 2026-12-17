import {
  Controller,
  ForbiddenException,
  Get,
  Header,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { CookieOptions, Response } from 'express';
import { authCookieName, tokenLifetimeSeconds } from './domain/index.ts';
import { AuthService } from './services/index.ts';

@Controller('auth')
export class AuthController {
  private readonly cookieOptions: CookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  };

  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.NO_CONTENT)
  public login(
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) response: Response,
  ): void {
    const token = this.auth.login(authorization);

    if (!token) {
      response.setHeader(
        'WWW-Authenticate',
        'Basic realm="Weather", charset="UTF-8"',
      );

      throw new UnauthorizedException();
    }

    response.cookie(authCookieName, token, {
      ...this.cookieOptions,
      maxAge: tokenLifetimeSeconds * 1000,
    });
  }

  @Get('me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store')
  public me(@Headers('cookie') cookie: string | undefined): void {
    if (!this.auth.hasValidSession(cookie)) {
      throw new ForbiddenException();
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  public logout(@Res({ passthrough: true }) response: Response): void {
    response.clearCookie(authCookieName, this.cookieOptions);
  }
}
