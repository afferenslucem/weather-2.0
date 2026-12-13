import { createHash, timingSafeEqual } from 'node:crypto';
import {
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Config } from '../../config/environment.ts';
import {
  type AuthCredentials,
  authCookieName,
  tokenLifetimeSeconds,
  type TokenSigningConfig,
} from '../domain/index.ts';

@Injectable()
export class AuthService {
  private readonly credentials: AuthCredentials;
  private cachedCredentialsHash: Buffer | undefined;

  constructor(
    @Inject(ConfigService) private readonly config: ConfigService<Config>,
    @Inject(JwtService) private readonly jwt: JwtService,
  ) {
    this.credentials = this.loadCredentials();
  }

  public hasValidSession(cookieHeader: string | undefined): boolean {
    const cookiePrefix = `${authCookieName}=`;
    const token = cookieHeader
      ?.split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(cookiePrefix))
      ?.slice(cookiePrefix.length);

    return !!token && this.verifyToken(token);
  }

  public verifyToken(token: string): boolean {
    const config = this.readSigningConfig();

    if (!config) {
      return false;
    }

    try {
      const { sub, exp } = this.jwt.verify<{ sub?: unknown; exp?: unknown }>(
        token,
        { algorithms: ['HS256'], secret: config.salt },
      );

      return sub === config.username && Number.isFinite(exp);
    } catch {
      return false;
    }
  }

  public login(authorization: string | undefined): string | undefined {
    const config = this.readSigningConfig();

    if (!config) {
      throw new ServiceUnavailableException('Authentication is not configured');
    }

    const { username, salt } = config;
    const credentials = this.readBasicAuthHeader(authorization);

    if (!credentials) {
      return;
    }

    const receivedHash = createHash('sha256').update(credentials).digest();

    if (!timingSafeEqual(this.expectedCredentialsHash, receivedHash)) {
      return;
    }

    return this.jwt.sign(
      { sub: username },
      { algorithm: 'HS256', secret: salt, expiresIn: tokenLifetimeSeconds },
    );
  }

  private readSigningConfig(): TokenSigningConfig | undefined {
    const { username, password } = this.credentials;
    const salt = this.config.get('APPLICATION_SALT', { infer: true });

    if (!username || !password || !salt?.trim()) {
      return;
    }

    return { username, salt };
  }

  private get expectedCredentialsHash(): Buffer {
    const { username, password } = this.credentials;

    return (this.cachedCredentialsHash ??= createHash('sha256')
      .update(`${username}:${password}`)
      .digest());
  }

  private loadCredentials(): AuthCredentials {
    return {
      username: this.config.get('AUTH_USERNAME', { infer: true }),
      password: this.config.get('AUTH_PASSWORD', { infer: true }),
    };
  }

  private readBasicAuthHeader(
    authorization: string | undefined,
  ): Buffer | undefined {
    const encodedCredentials = authorization?.match(
      /^Basic +([A-Za-z0-9+/]+={0,2})$/i,
    )?.[1];

    if (!encodedCredentials) {
      return;
    }

    const credentials = Buffer.from(encodedCredentials, 'base64');

    if (credentials.toString('base64') !== encodedCredentials) {
      return;
    }

    return credentials;
  }
}
