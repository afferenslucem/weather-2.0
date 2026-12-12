import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';
import { AuthController } from './auth.controller.ts';
import { AuthService } from './services/index.ts';

describe('AuthController', () => {
  const config = new ConfigService({
    AUTH_USERNAME: 'weather-test',
    AUTH_PASSWORD: 'pass:word',
    APPLICATION_SALT: 'test-signing-key',
    NODE_ENV: 'production',
  });
  const jwt = new JwtService();
  const controller = new AuthController(new AuthService(config, jwt), config);

  it('sets an expiring cookie with a signed JWT and clears it on logout', () => {
    const cookie = vi.fn();
    const clearCookie = vi.fn();
    const response = { cookie, clearCookie } as unknown as Response;
    const authorization = `Basic ${Buffer.from('weather-test:pass:word').toString('base64')}`;

    controller.login(authorization, response);

    const options = {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
    };

    expect(cookie).toHaveBeenCalledExactlyOnceWith(
      'access_token',
      expect.any(String),
      {
        ...options,
        maxAge: 3_600_000,
      },
    );

    const token = cookie.mock.calls[0]?.[1] as string;
    const claims = jwt.verify<{ sub: string; iat: number; exp: number }>(token, {
      algorithms: ['HS256'],
      secret: 'test-signing-key',
    });

    expect(claims.sub).toBe('weather-test');
    expect(claims.exp - claims.iat).toBe(3600);

    controller.logout(response);

    expect(clearCookie).toHaveBeenCalledExactlyOnceWith(
      'access_token',
      options,
    );
  });

  it.each([undefined, 'Basic dGVzdA===', 'Basic d2VhdGhlci10ZXN0Ondyb25n'])(
    'rejects invalid credentials (%s) with a Basic challenge',
    (authorization) => {
      const cookie = vi.fn();
      const setHeader = vi.fn();
      const response = { cookie, setHeader } as unknown as Response;

      expect(() => controller.login(authorization, response)).toThrow(
        UnauthorizedException,
      );
      expect(setHeader).toHaveBeenCalledExactlyOnceWith(
        'WWW-Authenticate',
        'Basic realm="Weather", charset="UTF-8"',
      );
      expect(cookie).not.toHaveBeenCalled();
    },
  );
});
